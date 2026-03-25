import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useStore } from '../../store';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'parent' | 'child'>('parent');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const setUser = useStore((state) => state.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // 登录
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        // 获取用户信息（首次登录可能还没有 profile）
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profile) {
          setUser(profile);
        } else {
          const meta = (data.user.user_metadata || {}) as {
            name?: string;
            role?: 'parent' | 'child';
          };

          const profilePayload = {
            id: data.user.id,
            email: data.user.email || email,
            name: meta.name || '新用户',
            role: meta.role === 'child' ? 'child' : 'parent',
          } as const;

          const { data: createdProfile, error: createProfileError } = await supabase
            .from('user_profiles')
            .insert(profilePayload)
            .select('*')
            .single();

          if (createProfileError) throw createProfileError;

          setUser(createdProfile);
        }
      } else {
        // 注册（把 name/role 先写入 auth metadata）
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role,
            },
          },
        });

        if (error) throw error;

        // 仅在已拿到 session 时才创建 profile（邮箱验证开启时 session 可能为空）
        if (data.user && data.session) {
          const { data: createdProfile, error: profileError } = await supabase
            .from('user_profiles')
            .insert({
              id: data.user.id,
              email,
              name,
              role,
            })
            .select('*')
            .single();

          if (profileError) throw profileError;

          setUser(createdProfile);
        } else {
          // 邮箱验证模式：先提示用户去验证邮箱，再登录触发 profile 创建
          setIsLogin(true);
          setError('注册成功，请先到邮箱完成验证，再回来登录。');
          return;
        }
      }
    } catch (err: any) {
      setError(err.message || '操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🎓 学习打卡
          </h1>
          <p className="text-gray-600">
            {isLogin ? '欢迎回来' : '创建新账号'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  姓名
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  角色
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="parent"
                      checked={role === 'parent'}
                      onChange={(e) => setRole(e.target.value as 'parent')}
                      className="mr-2"
                    />
                    家长
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="child"
                      checked={role === 'child'}
                      onChange={(e) => setRole(e.target.value as 'child')}
                      className="mr-2"
                    />
                    孩子
                  </label>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              邮箱
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              minLength={6}
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? '处理中...' : isLogin ? '登录' : '注册'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-blue-600 hover:underline text-sm"
          >
            {isLogin ? '还没有账号？去注册' : '已有账号？去登录'}
          </button>
        </div>
      </div>
    </div>
  );
}
