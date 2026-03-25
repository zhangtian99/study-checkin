// 用户类型
export interface User {
  id: string;
  email: string;
  role: 'parent' | 'child';
  name: string;
  avatar?: string;
  parentId?: string; // 如果是孩子，关联的家长ID
  createdAt: string;
}

// 孩子账号（家长视角）
export interface Child {
  id: string;
  parentId: string;
  name: string;
  avatar?: string;
  age?: number;
  createdAt: string;
}

// 学习任务
export interface Task {
  id: string;
  userId: string;
  childId?: string; // 如果是家长创建，关联到具体孩子
  title: string;
  description?: string;
  points: number; // 完成可获得的积分
  type: 'once' | 'daily' | 'weekly'; // 单次/每天/每周
  status: 'pending' | 'completed';
  completedAt?: string;
  createdAt: string;
}

// 行为习惯
export interface Habit {
  id: string;
  userId: string;
  childId?: string;
  name: string;
  icon: string;
  points: number; // 打卡获得的积分
  streak: number; // 连续打卡天数
  lastCheckedAt?: string;
  createdAt: string;
}

// 习惯打卡记录
export interface HabitLog {
  id: string;
  habitId: string;
  userId: string;
  checkedAt: string;
}

// 积分记录
export interface PointsLog {
  id: string;
  userId: string;
  childId?: string;
  amount: number; // 正数为获得，负数为消费
  type: 'task' | 'habit' | 'reward' | 'pet';
  description: string;
  createdAt: string;
}

// 电子宠物
export interface Pet {
  id: string;
  userId: string;
  childId?: string;
  name: string;
  type: 'cat' | 'dog' | 'rabbit' | 'bird'; // 宠物类型
  level: number;
  exp: number; // 经验值
  hunger: number; // 饥饿度 0-100
  happiness: number; // 快乐度 0-100
  health: number; // 健康度 0-100
  cleanliness: number; // 清洁度 0-100
  energy: number; // 精力 0-100
  lastFedAt?: string;
  lastPlayedAt?: string;
  lastCleanedAt?: string;
  lastSleptAt?: string;
  createdAt: string;
}

// 宠物互动记录
export interface PetAction {
  id: string;
  petId: string;
  userId: string;
  action: 'feed' | 'play' | 'clean' | 'sleep' | 'train';
  pointsCost: number; // 消耗的积分
  createdAt: string;
}
