import { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Plus, Check, Flame, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Habit } from '../types';

export default function HabitsPage() {
  const user = useStore((state) => state.user);
  const habits = useStore((state) => state.habits);
  const setHabits = useStore((state) => state.setHabits);
  const updateHabit = useStore((state) => state.updateHabit);
  const deleteHabit = useStore((state) => state.deleteHabit);
  const addPoints = useStore((state) => state.addPoints);
  const addPointsLog = useStore((state) => state.addPointsLog);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [newHabit, setNewHabit] = useState({
    name: '',
    icon: '✅',
    points: 5,
  });

  const iconOptions = ['✅', '📚', '🏃', '🥗', '💧', '😴', '🧘', '🎨', '🎵', '🌟'];

  useEffect(() => {
    loadHabits();
  }, [user]);

  const loadHabits = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from('habits')
      .select('*')
      .eq('userId', user.id)
      .order('createdAt', { ascending: false });
    
    if (data) setHabits(data);
  };

  const handleAddHabit = async () => {
    if (!user || !newHabit.name) return;
    
    const habit: Habit = {
      id: crypto.randomUUID(),
      userId: user.id,
      ...newHabit,
      streak: 0,
      createdAt: new Date().toISOString(),
    };
    
    const { error } = await supabase.from('habits').insert(habit);
    
    if (!error) {
      setHabits([habit, ...habits]);
      setShowAddModal(false);
      setNewHabit({ name: '', icon: '✅', points: 5 });
    }
  };

  const handleCheckHabit = async (habit: Habit) => {
    const now = new Date().toISOString();
    const today = new Date().toDateString();
    const lastChecked = habit.lastCheckedAt ? new Date(habit.lastCheckedAt).toDateString() : null;
    
    // 检查今天是否已打卡
    if (lastChecked === today) {
      alert('今天已经打卡过了！');
      return;
    }
    
    // 计算连续天数
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isConsecutive = lastChecked === yesterday.toDateString();
    const newStreak = isConsecutive ? habit.streak + 1 : 1;
    
    // 更新习惯
    const updates = {
      streak: newStreak,
      lastCheckedAt: now,
    };
    
    await supabase
      .from('habits')
      .update(updates)
      .eq('id', habit.id);
    
    updateHabit(habit.id, updates);
    
    // 记录打卡日志
    await supabase.from('habit_logs').insert({
      id: crypto.randomUUID(),
      habitId: habit.id,
      userId: user!.id,
      checkedAt: now,
    });
    
    // 增加积分
    addPoints(habit.points);
    
    // 记录积分日志
    const log = {
      id: crypto.randomUUID(),
      userId: user!.id,
      amount: habit.points,
      type: 'habit' as const,
      description: `习惯打卡：${habit.name}`,
      createdAt: now,
    };
    
    await supabase.from('points_logs').insert(log);
    addPointsLog(log);
  };

  const handleDeleteHabit = async (id: string) => {
    await supabase.from('habits').delete().eq('id', id);
    deleteHabit(id);
  };

  const isCheckedToday = (habit: Habit) => {
    if (!habit.lastCheckedAt) return false;
    const today = new Date().toDateString();
    const lastChecked = new Date(habit.lastCheckedAt).toDateString();
    return lastChecked === today;
  };

  return (
    <div className="pb-24">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">行为习惯</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
        >
          <Plus className="w-5 h-5" />
          添加习惯
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {habits.map((habit) => {
          const checked = isCheckedToday(habit);
          
          return (
            <div
              key={habit.id}
              className={`bg-white rounded-xl p-6 shadow-sm border-2 transition ${
                checked
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-4xl">{habit.icon}</div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg">
                      {habit.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded">
                        +{habit.points} 积分
                      </span>
                      {habit.streak > 0 && (
                        <span className="flex items-center gap-1 text-orange-600 text-sm font-semibold">
                          <Flame className="w-4 h-4" />
                          {habit.streak} 天
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => handleDeleteHabit(habit.id)}
                  className="text-gray-400 hover:text-red-500 transition"
                  title="删除"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              
              <button
                onClick={() => !checked && handleCheckHabit(habit)}
                disabled={checked}
                className={`w-full py-3 rounded-lg font-medium transition flex items-center justify-center gap-2 ${
                  checked
                    ? 'bg-green-500 text-white cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {checked ? (
                  <>
                    <Check className="w-5 h-5" />
                    今日已打卡
                  </>
                ) : (
                  '打卡'
                )}
              </button>
            </div>
          );
        })}
        
        {habits.length === 0 && (
          <div className="col-span-2 text-center py-12 text-gray-400">
            还没有添加习惯，点击右上角添加吧！
          </div>
        )}
      </div>

      {/* 添加习惯弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">添加新习惯</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  习惯名称
                </label>
                <input
                  type="text"
                  value={newHabit.name}
                  onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例如：每天阅读30分钟"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择图标
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {iconOptions.map((icon) => (
                    <button
                      key={icon}
                      onClick={() => setNewHabit({ ...newHabit, icon })}
                      className={`text-3xl p-3 rounded-lg border-2 transition ${
                        newHabit.icon === icon
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  积分奖励
                </label>
                <input
                  type="number"
                  value={newHabit.points}
                  onChange={(e) => setNewHabit({ ...newHabit, points: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                取消
              </button>
              <button
                onClick={handleAddHabit}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
