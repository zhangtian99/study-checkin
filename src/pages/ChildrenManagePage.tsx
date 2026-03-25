import { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Plus, Users, Trash2, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Child } from '../types';

export default function ChildrenManagePage() {
  const user = useStore((state) => state.user);
  const children = useStore((state) => state.children);
  const setChildren = useStore((state) => state.setChildren);
  const addChild = useStore((state) => state.addChild);
  const deleteChild = useStore((state) => state.deleteChild);
  const currentChildId = useStore((state) => state.currentChildId);
  const setCurrentChildId = useStore((state) => state.setCurrentChildId);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [newChild, setNewChild] = useState({
    name: '',
    age: '',
  });

  useEffect(() => {
    loadChildren();
  }, [user]);

  const loadChildren = async () => {
    if (!user || user.role !== 'parent') return;
    
    const { data } = await supabase
      .from('children')
      .select('*')
      .eq('parentId', user.id)
      .order('createdAt', { ascending: false });
    
    if (data) {
      setChildren(data);
      // 默认选中第一个孩子
      if (data.length > 0 && !currentChildId) {
        setCurrentChildId(data[0].id);
      }
    }
  };

  const handleAddChild = async () => {
    if (!user || !newChild.name) return;
    
    const child: Child = {
      id: crypto.randomUUID(),
      parentId: user.id,
      name: newChild.name,
      age: newChild.age ? parseInt(newChild.age) : undefined,
      createdAt: new Date().toISOString(),
    };
    
    const { error } = await supabase.from('children').insert(child);
    
    if (!error) {
      addChild(child);
      setShowAddModal(false);
      setNewChild({ name: '', age: '' });
      
      // 如果是第一个孩子，自动选中
      if (children.length === 0) {
        setCurrentChildId(child.id);
      }
    }
  };

  const handleDeleteChild = async (id: string) => {
    if (!confirm('确定要删除这个孩子账号吗？相关数据也会被删除。')) return;
    
    await supabase.from('children').delete().eq('id', id);
    deleteChild(id);
    
    // 如果删除的是当前选中的孩子，切换到第一个
    if (currentChildId === id) {
      const remaining = children.filter((c) => c.id !== id);
      setCurrentChildId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const handleSelectChild = (id: string) => {
    setCurrentChildId(id);
  };

  if (user?.role !== 'parent') {
    return null;
  }

  return (
    <div className="pb-24">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Users className="w-7 h-7" />
          孩子管理
        </h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
        >
          <Plus className="w-5 h-5" />
          添加孩子
        </button>
      </div>

      {children.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
          <div className="text-6xl mb-4">👶</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            还没有添加孩子
          </h3>
          <p className="text-gray-600 mb-6">
            添加孩子账号，为他们创建学习任务和习惯
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            添加第一个孩子
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {children.map((child) => {
            const isSelected = currentChildId === child.id;
            
            return (
              <div
                key={child.id}
                onClick={() => handleSelectChild(child.id)}
                className={`bg-white rounded-xl p-6 shadow-sm border-2 transition cursor-pointer ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-xl font-bold">
                      {child.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 text-lg">
                        {child.name}
                      </h3>
                      {child.age && (
                        <p className="text-sm text-gray-500">{child.age} 岁</p>
                      )}
                    </div>
                  </div>
                  
                  {isSelected && (
                    <div className="bg-blue-500 text-white p-1 rounded-full">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectChild(child.id);
                    }}
                    className={`flex-1 py-2 rounded-lg font-medium transition ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {isSelected ? '当前选中' : '选择'}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteChild(child.id);
                    }}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                    title="删除"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 添加孩子弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">添加孩子</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  姓名 *
                </label>
                <input
                  type="text"
                  value={newChild.name}
                  onChange={(e) => setNewChild({ ...newChild, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="孩子的名字"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  年龄（可选）
                </label>
                <input
                  type="number"
                  value={newChild.age}
                  onChange={(e) => setNewChild({ ...newChild, age: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例如：8"
                  min="1"
                  max="18"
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
                onClick={handleAddChild}
                disabled={!newChild.name}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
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
