import { useStore } from '../store';
import { User, Mail, Shield, Info, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function SettingsPage() {
  const user = useStore((state) => state.user);
  const setUser = useStore((state) => state.setUser);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <div className="pb-24">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">设置</h2>

      {/* 用户信息 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">个人信息</h3>
        </div>
        
        <div className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="font-semibold text-gray-800 text-lg">{user?.name}</div>
              <div className="text-sm text-gray-500">
                {user?.role === 'parent' ? '家长账号' : '孩子账号'}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-gray-700">
              <Mail className="w-5 h-5 text-gray-400" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-700">
              <User className="w-5 h-5 text-gray-400" />
              <span>用户 ID: {user?.id.slice(0, 8)}...</span>
            </div>
          </div>
        </div>
      </div>

      {/* 应用信息 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">应用信息</h3>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Info className="w-5 h-5 text-gray-400" />
              <span className="text-gray-700">版本号</span>
            </div>
            <span className="text-gray-600">v1.0.0</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-gray-400" />
              <span className="text-gray-700">数据安全</span>
            </div>
            <span className="text-green-600 text-sm">已加密</span>
          </div>
        </div>
      </div>

      {/* 关于 */}
      <div className="bg-blue-50 rounded-xl p-6 border border-blue-200 mb-6">
        <h3 className="font-semibold text-blue-900 mb-3">📚 关于学习打卡</h3>
        <p className="text-sm text-blue-800 leading-relaxed">
          学习打卡是一款帮助孩子养成良好学习习惯的应用。通过任务打卡、习惯培养、积分激励和电子宠物养成，让学习变得更有趣！
        </p>
      </div>

      {/* 退出登录 */}
      <button
        onClick={handleLogout}
        className="w-full bg-red-500 text-white py-3 rounded-lg font-medium hover:bg-red-600 transition flex items-center justify-center gap-2"
      >
        <LogOut className="w-5 h-5" />
        退出登录
      </button>

      {/* 版权信息 */}
      <div className="mt-8 text-center text-sm text-gray-400">
        <p>© 2026 学习打卡系统</p>
        <p className="mt-1">用心陪伴孩子成长</p>
      </div>
    </div>
  );
}
