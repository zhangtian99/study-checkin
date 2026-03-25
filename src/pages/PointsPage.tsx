import { useEffect } from 'react';
import { useStore } from '../store';
import { TrendingUp, Trophy, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function PointsPage() {
  const user = useStore((state) => state.user);
  const totalPoints = useStore((state) => state.totalPoints);
  const pointsLogs = useStore((state) => state.pointsLogs);
  const setPointsLogs = useStore((state) => state.setPointsLogs);
  const setTotalPoints = useStore((state) => state.setTotalPoints);

  useEffect(() => {
    loadPointsData();
  }, [user]);

  const loadPointsData = async () => {
    if (!user) return;
    
    // 加载积分记录
    const { data: logs } = await supabase
      .from('points_logs')
      .select('*')
      .eq('userId', user.id)
      .order('createdAt', { ascending: false })
      .limit(50);
    
    if (logs) {
      setPointsLogs(logs);
      
      // 计算总积分
      const total = logs.reduce((sum, log) => sum + log.amount, 0);
      setTotalPoints(total);
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      task: '任务',
      habit: '习惯',
      reward: '兑换',
      pet: '宠物',
    };
    return labels[type] || type;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      task: 'bg-blue-100 text-blue-700',
      habit: 'bg-green-100 text-green-700',
      reward: 'bg-purple-100 text-purple-700',
      pet: 'bg-pink-100 text-pink-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  // 统计数据
  const todayLogs = pointsLogs.filter((log) => {
    const today = new Date().toDateString();
    const logDate = new Date(log.createdAt).toDateString();
    return logDate === today;
  });

  const todayEarned = todayLogs
    .filter((log) => log.amount > 0)
    .reduce((sum, log) => sum + log.amount, 0);

  const todaySpent = Math.abs(
    todayLogs
      .filter((log) => log.amount < 0)
      .reduce((sum, log) => sum + log.amount, 0)
  );

  const weekLogs = pointsLogs.filter((log) => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(log.createdAt) >= weekAgo;
  });

  const weekEarned = weekLogs
    .filter((log) => log.amount > 0)
    .reduce((sum, log) => sum + log.amount, 0);

  return (
    <div className="pb-24">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">积分管理</h2>

      {/* 积分总览 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <Trophy className="w-8 h-8" />
            <span className="text-lg font-medium">总积分</span>
          </div>
          <div className="text-4xl font-bold">{totalPoints}</div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-2 text-green-600">
            <TrendingUp className="w-6 h-6" />
            <span className="font-medium">今日获得</span>
          </div>
          <div className="text-3xl font-bold text-gray-800">+{todayEarned}</div>
          <div className="text-sm text-gray-500 mt-1">
            消费 {todaySpent} 积分
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-2 text-blue-600">
            <Calendar className="w-6 h-6" />
            <span className="font-medium">本周获得</span>
          </div>
          <div className="text-3xl font-bold text-gray-800">+{weekEarned}</div>
          <div className="text-sm text-gray-500 mt-1">
            近7天统计
          </div>
        </div>
      </div>

      {/* 积分记录 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">积分记录</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {pointsLogs.map((log) => (
            <div key={log.id} className="px-6 py-4 hover:bg-gray-50 transition">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-1 rounded ${getTypeColor(log.type)}`}>
                      {getTypeLabel(log.type)}
                    </span>
                    <span className="text-sm text-gray-600">
                      {log.description}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(log.createdAt).toLocaleString('zh-CN')}
                  </div>
                </div>
                
                <div className={`text-xl font-bold ${
                  log.amount > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {log.amount > 0 ? '+' : ''}{log.amount}
                </div>
              </div>
            </div>
          ))}
          
          {pointsLogs.length === 0 && (
            <div className="px-6 py-12 text-center text-gray-400">
              还没有积分记录
            </div>
          )}
        </div>
      </div>

      {/* 积分说明 */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-3">💡 如何获得积分？</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>• 完成学习任务可获得积分奖励</li>
          <li>• 每日习惯打卡可获得积分</li>
          <li>• 连续打卡天数越多，奖励越丰厚</li>
          <li>• 积分可用于喂养电子宠物</li>
        </ul>
      </div>
    </div>
  );
}
