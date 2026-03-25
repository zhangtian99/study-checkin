import { create } from 'zustand';
import type { User, Task, Habit, Pet, PointsLog, Child } from '../types';

interface AppState {
  // 用户状态
  user: User | null;
  setUser: (user: User | null) => void;
  
  // 孩子管理（家长端）
  children: Child[];
  setChildren: (children: Child[]) => void;
  addChild: (child: Child) => void;
  deleteChild: (id: string) => void;
  
  // 当前选中的孩子（家长端切换用）
  currentChildId: string | null;
  setCurrentChildId: (id: string | null) => void;
  
  // 任务列表
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  
  // 习惯列表
  habits: Habit[];
  setHabits: (habits: Habit[]) => void;
  addHabit: (habit: Habit) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  
  // 积分
  totalPoints: number;
  setTotalPoints: (points: number) => void;
  addPoints: (amount: number) => void;
  
  // 积分记录
  pointsLogs: PointsLog[];
  setPointsLogs: (logs: PointsLog[]) => void;
  addPointsLog: (log: PointsLog) => void;
  
  // 宠物
  pet: Pet | null;
  setPet: (pet: Pet | null) => void;
  updatePet: (updates: Partial<Pet>) => void;
}

export const useStore = create<AppState>((set) => ({
  // 用户
  user: null,
  setUser: (user) => set({ user }),
  
  // 孩子管理
  children: [],
  setChildren: (children) => set({ children }),
  addChild: (child) => set((state) => ({ children: [...state.children, child] })),
  deleteChild: (id) =>
    set((state) => ({ children: state.children.filter((c) => c.id !== id) })),
  
  // 当前选中的孩子
  currentChildId: null,
  setCurrentChildId: (id) => set({ currentChildId: id }),
  
  // 任务
  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),
  deleteTask: (id) =>
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
  
  // 习惯
  habits: [],
  setHabits: (habits) => set({ habits }),
  addHabit: (habit) => set((state) => ({ habits: [...state.habits, habit] })),
  updateHabit: (id, updates) =>
    set((state) => ({
      habits: state.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
    })),
  deleteHabit: (id) =>
    set((state) => ({ habits: state.habits.filter((h) => h.id !== id) })),
  
  // 积分
  totalPoints: 0,
  setTotalPoints: (points) => set({ totalPoints: points }),
  addPoints: (amount) =>
    set((state) => ({ totalPoints: state.totalPoints + amount })),
  
  // 积分记录
  pointsLogs: [],
  setPointsLogs: (logs) => set({ pointsLogs: logs }),
  addPointsLog: (log) =>
    set((state) => ({ pointsLogs: [log, ...state.pointsLogs] })),
  
  // 宠物
  pet: null,
  setPet: (pet) => set({ pet }),
  updatePet: (updates) =>
    set((state) => ({
      pet: state.pet ? { ...state.pet, ...updates } : null,
    })),
}));
