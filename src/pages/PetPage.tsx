import { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Heart, Smile, Activity, Plus, Sparkles, Droplets, Zap } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Pet } from '../types';

export default function PetPage() {
  const user = useStore((state) => state.user);
  const pet = useStore((state) => state.pet);
  const setPet = useStore((state) => state.setPet);
  const updatePet = useStore((state) => state.updatePet);
  const totalPoints = useStore((state) => state.totalPoints);
  const addPoints = useStore((state) => state.addPoints);
  const addPointsLog = useStore((state) => state.addPointsLog);
  const currentChildId = useStore((state) => state.currentChildId);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPet, setNewPet] = useState({
    name: '',
    type: 'cat' as 'cat' | 'dog' | 'rabbit' | 'bird',
  });

  const petTypes = [
    { type: 'cat', emoji: '🐱', name: '小猫' },
    { type: 'dog', emoji: '🐶', name: '小狗' },
    { type: 'rabbit', emoji: '🐰', name: '兔子' },
    { type: 'bird', emoji: '🐦', name: '小鸟' },
  ];

  useEffect(() => {
    loadPet();
  }, [user, currentChildId]);

  const loadPet = async () => {
    if (!user) return;
    
    let query = supabase.from('pets').select('*').eq('userId', user.id);
    
    // 如果是家长且选中了孩子，加载该孩子的宠物
    if (user.role === 'parent' && currentChildId) {
      query = query.eq('childId', currentChildId);
    }
    
    const { data } = await query.single();
    
    if (data) setPet(data);
  };

  const handleCreatePet = async () => {
    if (!user || !newPet.name) return;
    
    const newPetData: Pet = {
      id: crypto.randomUUID(),
      userId: user.id,
      childId: user.role === 'parent' ? currentChildId || undefined : undefined,
      ...newPet,
      level: 1,
      exp: 0,
      hunger: 100,
      happiness: 100,
      health: 100,
      cleanliness: 100,
      energy: 100,
      createdAt: new Date().toISOString(),
    };
    
    const { error } = await supabase.from('pets').insert(newPetData);
    
    if (!error) {
      setPet(newPetData);
      setShowCreateModal(false);
      setNewPet({ name: '', type: 'cat' });
    }
  };

  const handleAction = async (action: 'feed' | 'play' | 'clean' | 'sleep' | 'train', cost: number, updates: Partial<Pet>) => {
    if (!pet || totalPoints < cost) {
      alert(`积分不足！需要 ${cost} 积分`);
      return;
    }
    
    const now = new Date().toISOString();
    const actionUpdates = { ...updates };
    
    // 根据动作类型更新时间戳
    if (action === 'feed') actionUpdates.lastFedAt = now;
    if (action === 'play') actionUpdates.lastPlayedAt = now;
    if (action === 'clean') actionUpdates.lastCleanedAt = now;
    if (action === 'sleep') actionUpdates.lastSleptAt = now;
    
    await supabase.from('pets').update(actionUpdates).eq('id', pet.id);
    updatePet(actionUpdates);
    
    // 扣除积分
    addPoints(-cost);
    
    // 记录积分日志
    const actionNames: Record<string, string> = {
      feed: '喂养',
      play: '玩耍',
      clean: '清洁',
      sleep: '休息',
      train: '训练',
    };
    
    const log = {
      id: crypto.randomUUID(),
      userId: user!.id,
      childId: user!.role === 'parent' ? currentChildId || undefined : undefined,
      amount: -cost,
      type: 'pet' as const,
      description: `${actionNames[action]} ${pet.name}`,
      createdAt: now,
    };
    
    await supabase.from('points_logs').insert(log);
    addPointsLog(log);
    
    // 记录宠物互动
    await supabase.from('pet_actions').insert({
      id: crypto.randomUUID(),
      petId: pet.id,
      userId: user!.id,
      action,
      pointsCost: cost,
      createdAt: now,
    });
  };

  const handleFeed = () => {
    if (!pet) return;
    handleAction('feed', 5, {
      hunger: Math.min(100, pet.hunger + 20),
      health: Math.min(100, pet.health + 5),
    });
  };

  const handlePlay = () => {
    if (!pet) return;
    const expGain = 10;
    const expNeeded = pet.level * 100;
    let newExp = pet.exp + expGain;
    let newLevel = pet.level;
    
    if (newExp >= expNeeded) {
      newExp = newExp - expNeeded;
      newLevel = pet.level + 1;
    }
    
    handleAction('play', 3, {
      happiness: Math.min(100, pet.happiness + 15),
      energy: Math.max(0, pet.energy - 10),
      exp: newExp,
      level: newLevel,
    });
  };

  const handleClean = () => {
    if (!pet) return;
    handleAction('clean', 4, {
      cleanliness: Math.min(100, pet.cleanliness + 30),
      health: Math.min(100, pet.health + 10),
      happiness: Math.min(100, pet.happiness + 5),
    });
  };

  const handleSleep = () => {
    if (!pet) return;
    handleAction('sleep', 2, {
      energy: Math.min(100, pet.energy + 40),
      health: Math.min(100, pet.health + 15),
    });
  };

  const handleTrain = () => {
    if (!pet) return;
    const expGain = 20;
    const expNeeded = pet.level * 100;
    let newExp = pet.exp + expGain;
    let newLevel = pet.level;
    
    if (newExp >= expNeeded) {
      newExp = newExp - expNeeded;
      newLevel = pet.level + 1;
    }
    
    handleAction('train', 8, {
      exp: newExp,
      level: newLevel,
      energy: Math.max(0, pet.energy - 20),
      happiness: Math.min(100, pet.happiness + 10),
    });
  };

  const getPetEmoji = (type: string) => {
    return petTypes.find((p) => p.type === type)?.emoji || '🐱';
  };

  const getStatusColor = (value: number) => {
    if (value >= 70) return 'bg-green-500';
    if (value >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (!pet) {
    return (
      <div className="pb-24">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">电子宠物</h2>
        
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
          <div className="text-6xl mb-4">🐾</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            还没有宠物
          </h3>
          <p className="text-gray-600 mb-6">
            领养一只可爱的电子宠物，用积分照顾它成长吧！
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            领养宠物
          </button>
        </div>

        {/* 创建宠物弹窗 */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <h3 className="text-xl font-bold text-gray-800 mb-4">领养宠物</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    宠物名字
                  </label>
                  <input
                    type="text"
                    value={newPet.name}
                    onChange={(e) => setNewPet({ ...newPet, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="给它起个名字吧"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    选择宠物
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {petTypes.map((type) => (
                      <button
                        key={type.type}
                        onClick={() => setNewPet({ ...newPet, type: type.type as any })}
                        className={`p-4 rounded-lg border-2 transition ${
                          newPet.type === type.type
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-4xl mb-2">{type.emoji}</div>
                        <div className="font-medium text-gray-800">{type.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  取消
                </button>
                <button
                  onClick={handleCreatePet}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  领养
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const expNeeded = pet.level * 100;
  const expProgress = (pet.exp / expNeeded) * 100;

  return (
    <div className="pb-24">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">电子宠物</h2>

      {/* 宠物展示 */}
      <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 mb-6 shadow-lg">
        <div className="text-center mb-6">
          <div className="text-7xl mb-3 animate-bounce">
            {getPetEmoji(pet.type)}
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-1">{pet.name}</h3>
          <div className="flex items-center justify-center gap-2 text-purple-700">
            <Sparkles className="w-5 h-5" />
            <span className="font-semibold">等级 {pet.level}</span>
          </div>
        </div>

        {/* 经验条 */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-700 mb-1">
            <span>经验值</span>
            <span>{pet.exp} / {expNeeded}</span>
          </div>
          <div className="h-2 bg-white rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
              style={{ width: `${expProgress}%` }}
            />
          </div>
        </div>

        {/* 状态条 */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: '饥饿度', value: pet.hunger, icon: Activity },
            { label: '快乐度', value: pet.happiness, icon: Smile },
            { label: '健康度', value: pet.health, icon: Heart },
            { label: '清洁度', value: pet.cleanliness, icon: Droplets },
            { label: '精力', value: pet.energy, icon: Zap },
          ].map((stat) => (
            <div key={stat.label} className="bg-white/50 rounded-lg p-2">
              <div className="flex items-center justify-between text-xs text-gray-700 mb-1">
                <span className="flex items-center gap-1">
                  <stat.icon className="w-3 h-3" />
                  {stat.label}
                </span>
                <span className="font-semibold">{stat.value}%</span>
              </div>
              <div className="h-1.5 bg-white rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${getStatusColor(stat.value)}`}
                  style={{ width: `${stat.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 互动按钮 */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleFeed}
          className="bg-white rounded-xl p-4 shadow-sm border-2 border-gray-200 hover:border-orange-500 hover:shadow-md transition"
        >
          <div className="text-3xl mb-1">🍖</div>
          <div className="font-semibold text-gray-800 text-sm mb-0.5">喂食</div>
          <div className="text-xs text-gray-600">消耗 5 积分</div>
          <div className="text-xs text-green-600 mt-0.5">饥饿+20 健康+5</div>
        </button>

        <button
          onClick={handlePlay}
          className="bg-white rounded-xl p-4 shadow-sm border-2 border-gray-200 hover:border-purple-500 hover:shadow-md transition"
        >
          <div className="text-3xl mb-1">🎾</div>
          <div className="font-semibold text-gray-800 text-sm mb-0.5">玩耍</div>
          <div className="text-xs text-gray-600">消耗 3 积分</div>
          <div className="text-xs text-green-600 mt-0.5">快乐+15 经验+10</div>
        </button>

        <button
          onClick={handleClean}
          className="bg-white rounded-xl p-4 shadow-sm border-2 border-gray-200 hover:border-blue-500 hover:shadow-md transition"
        >
          <div className="text-3xl mb-1">🛁</div>
          <div className="font-semibold text-gray-800 text-sm mb-0.5">清洁</div>
          <div className="text-xs text-gray-600">消耗 4 积分</div>
          <div className="text-xs text-green-600 mt-0.5">清洁+30 健康+10</div>
        </button>

        <button
          onClick={handleSleep}
          className="bg-white rounded-xl p-4 shadow-sm border-2 border-gray-200 hover:border-indigo-500 hover:shadow-md transition"
        >
          <div className="text-3xl mb-1">😴</div>
          <div className="font-semibold text-gray-800 text-sm mb-0.5">休息</div>
          <div className="text-xs text-gray-600">消耗 2 积分</div>
          <div className="text-xs text-green-600 mt-0.5">精力+40 健康+15</div>
        </button>

        <button
          onClick={handleTrain}
          className="bg-white rounded-xl p-4 shadow-sm border-2 border-gray-200 hover:border-red-500 hover:shadow-md transition col-span-2"
        >
          <div className="text-3xl mb-1">🏋️</div>
          <div className="font-semibold text-gray-800 text-sm mb-0.5">训练</div>
          <div className="text-xs text-gray-600">消耗 8 积分</div>
          <div className="text-xs text-green-600 mt-0.5">经验+20 快乐+10</div>
        </button>
      </div>

      {/* 提示 */}
      <div className="mt-4 bg-yellow-50 rounded-xl p-3 border border-yellow-200">
        <p className="text-xs text-yellow-800">
          💡 提示：完成任务和习惯打卡可以获得积分，用积分照顾你的宠物成长吧！
        </p>
      </div>
    </div>
  );
}
