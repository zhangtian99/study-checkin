import { useState, useEffect } from 'react';
import { useStore } from './store';
import { supabase } from './lib/supabase';
import Login from './components/auth/Login';
import Layout from './components/Layout';
import CheckinPage from './pages/CheckinPage';
import HabitsPage from './pages/HabitsPage';
import PointsPage from './pages/PointsPage';
import PetPage from './pages/PetPage';
import SettingsPage from './pages/SettingsPage';
import ChildrenManagePage from './pages/ChildrenManagePage';

function App() {
  const user = useStore((state) => state.user);
  const setUser = useStore((state) => state.setUser);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('checkin');

  useEffect(() => {
    // 检查用户登录状态
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        // 加载用户信息
        supabase
          .from('user_profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => {
            if (data) setUser(data);
          });
      }
      setLoading(false);
    });

    // 监听认证状态变化
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        supabase
          .from('user_profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => {
            if (data) setUser(data);
          });
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🎓</div>
          <div className="text-xl font-semibold text-gray-700">加载中...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'children':
        return <ChildrenManagePage />;
      case 'checkin':
        return <CheckinPage />;
      case 'habits':
        return <HabitsPage />;
      case 'points':
        return <PointsPage />;
      case 'pet':
        return <PetPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return user?.role === 'parent' ? <ChildrenManagePage /> : <CheckinPage />;
    }
  };

  return (
    <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;
