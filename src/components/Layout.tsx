import { useStore } from '../store';
import { BookOpen, Heart, Trophy, Cat, Settings, LogOut, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onPageChange: (page: string) => void;
}

export default function Layout({ children, currentPage, onPageChange }: LayoutProps) {
  const user = useStore((state) => state.user);
  const setUser = useStore((state) => state.setUser);
  const totalPoints = useStore((state) => state.totalPoints);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const tabs = [
    { id: 'checkin', name: '学习打卡', icon: BookOpen },
    { id: 'habits', name: '行为习惯', icon: Heart },
    { id: 'points', name: '积分管理', icon: Trophy },
    { id: 'pet', name: '电子宠物', icon: Cat },
    { id: 'settings', name: '设置', icon: Settings },
  ];

  // 家长端增加孩子管理
  if (user?.role === 'parent') {
    tabs.unshift({ id: 'children', name: '孩子管理', icon: Users });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">🎓</div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">学习打卡</h1>
              <p className="text-sm text-gray-500">
                {user?.name} · {user?.role === 'parent' ? '家长' : '孩子'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="bg-yellow-100 px-4 py-2 rounded-full flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-600" />
              <span className="font-bold text-yellow-700">{totalPoints}</span>
            </div>
            
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
              title="退出登录"
            >
              <LogOut className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>

      {/* 底部导航栏 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentPage === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => onPageChange(tab.id)}
                  className={`flex flex-col items-center py-3 px-4 transition ${
                    isActive
                      ? 'text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
