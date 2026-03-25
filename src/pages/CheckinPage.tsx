import { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Plus, CheckCircle, Clock, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Task } from '../types';

export default function CheckinPage() {
  const user = useStore((state) => state.user);
  const tasks = useStore((state) => state.tasks);
  const setTasks = useStore((state) => state.setTasks);
  const updateTask = useStore((state) => state.updateTask);
  const deleteTask = useStore((state) => state.deleteTask);
  const addPoints = useStore((state) => state.addPoints);
  const addPointsLog = useStore((state) => state.addPointsLog);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    points: 10,
    type: 'once' as 'once' | 'daily' | 'weekly',
  });

  useEffect(() => {
    loadTasks();
  }, [user]);

  const loadTasks = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .eq('userId', user.id)
      .order('createdAt', { ascending: false });
    
    if (data) setTasks(data);
  };

  const handleAddTask = async () => {
    if (!user || !newTask.title) return;
    
    const task: Task = {
      id: crypto.randomUUID(),
      userId: user.id,
      ...newTask,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    
    const { error } = await supabase.from('tasks').insert(task);
    
    if (!error) {
      setTasks([task, ...tasks]);
      setShowAddModal(false);
      setNewTask({ title: '', description: '', points: 10, type: 'once' });
    }
  };

  const handleCompleteTask = async (task: Task) => {
    const updates = {
      status: 'completed' as const,
      completedAt: new Date().toISOString(),
    };
    
    await supabase
      .from('tasks')
      .update(updates)
      .eq('id', task.id);
    
    updateTask(task.id, updates);
    
    // 增加积分
    addPoints(task.points);
    
    // 记录积分日志
    const log = {
      id: crypto.randomUUID(),
      userId: user!.id,
      amount: task.points,
      type: 'task' as const,
      description: `完成任务：${task.title}`,
      createdAt: new Date().toISOString(),
    };
    
    await supabase.from('points_logs').insert(log);
    addPointsLog(log);
  };

  const handleDeleteTask = async (id: string) => {
    await supabase.from('tasks').delete().eq('id', id);
    deleteTask(id);
  };

  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  return (
    <div className="pb-24">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">学习打卡</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
        >
          <Plus className="w-5 h-5" />
          添加任务
        </button>
      </div>

      {/* 待完成任务 */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-500" />
          待完成 ({pendingTasks.length})
        </h3>
        
        <div className="space-y-3">
          {pendingTasks.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800 mb-1">
                    {task.title}
                  </h4>
                  {task.description && (
                    <p className="text-sm text-gray-600 mb-2">
                      {task.description}
                    </p>
                  )}
                  <div className="flex items-center gap-3 text-sm">
                    <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                      +{task.points} 积分
                    </span>
                    <span className="text-gray-500">
                      {task.type === 'once' && '单次任务'}
                      {task.type === 'daily' && '每日任务'}
                      {task.type === 'weekly' && '每周任务'}
                    </span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCompleteTask(task)}
                    className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition"
                    title="完成"
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition"
                    title="删除"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {pendingTasks.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              暂无待完成任务
            </div>
          )}
        </div>
      </div>

      {/* 已完成任务 */}
      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-500" />
          已完成 ({completedTasks.length})
        </h3>
        
        <div className="space-y-3">
          {completedTasks.slice(0, 5).map((task) => (
            <div
              key={task.id}
              className="bg-gray-50 rounded-xl p-4 border border-gray-200 opacity-75"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-600 mb-1 line-through">
                    {task.title}
                  </h4>
                  <div className="text-sm text-gray-500">
                    完成于 {new Date(task.completedAt!).toLocaleString('zh-CN')}
                  </div>
                </div>
                <div className="text-green-600 font-semibold">
                  +{task.points}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 添加任务弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">添加新任务</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  任务名称
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例如：完成数学作业"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  任务描述（可选）
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="详细说明..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  积分奖励
                </label>
                <input
                  type="number"
                  value={newTask.points}
                  onChange={(e) => setNewTask({ ...newTask, points: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  任务类型
                </label>
                <select
                  value={newTask.type}
                  onChange={(e) => setNewTask({ ...newTask, type: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="once">单次任务</option>
                  <option value="daily">每日任务</option>
                  <option value="weekly">每周任务</option>
                </select>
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
                onClick={handleAddTask}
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
