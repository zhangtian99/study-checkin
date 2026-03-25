# 🎓 学习打卡系统

一个现代化的学习打卡和习惯养成应用，帮助孩子培养良好的学习习惯，通过游戏化的方式让学习变得更有趣。

## ✨ 核心功能

### 1. 📚 学习打卡
- 创建学习任务（单次/每日/每周）
- 完成任务获得积分奖励
- 任务进度追踪
- 已完成任务历史记录

### 2. 💪 行为习惯
- 自定义习惯清单
- 每日打卡记录
- 连续打卡天数统计（Streak）
- 习惯完成获得积分

### 3. 🏆 积分管理
- 实时积分统计
- 今日/本周获得积分展示
- 完整的积分收支记录
- 积分来源分类（任务/习惯/宠物）

### 4. 🐱 电子宠物
- 领养可爱的电子宠物（猫/狗/兔子/鸟）
- 用积分喂养和陪伴宠物
- 宠物等级和经验系统
- 宠物状态管理（饥饿度/快乐度/健康度）

### 5. ⚙️ 设置
- 个人信息管理
- 应用信息查看
- 账号安全设置

## 🎨 设计特点

- **现代化 UI**：采用 TailwindCSS，界面简洁美观
- **响应式设计**：完美适配手机和平板
- **流畅动画**：丰富的交互动画效果
- **游戏化激励**：通过积分和宠物系统激发学习兴趣

## 🛠️ 技术栈

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式方案**：TailwindCSS
- **状态管理**：Zustand
- **后端服务**：Supabase (PostgreSQL + Auth)
- **图标库**：Lucide React

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd study-checkin
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的 Supabase 配置：

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. 配置数据库

1. 登录 [Supabase](https://supabase.com)
2. 创建新项目
3. 打开 SQL Editor
4. 执行 `supabase/schema.sql` 中的 SQL 语句
5. 在 Authentication 设置中启用 Email/Password 登录

### 5. 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:5173` 查看应用。

## 📦 构建部署

### 构建生产版本

```bash
npm run build
```

构建产物在 `dist` 目录。

### 部署到 Vercel

1. 推送代码到 GitHub
2. 在 Vercel 导入项目
3. 配置环境变量：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. 部署完成

## 📊 数据库结构

- `user_profiles` - 用户档案
- `tasks` - 学习任务
- `habits` - 行为习惯
- `habit_logs` - 习惯打卡记录
- `points_logs` - 积分记录
- `pets` - 电子宠物
- `pet_actions` - 宠物互动记录

所有表都启用了 Row Level Security (RLS)，确保数据安全。

## 🎯 使用流程

### 家长/孩子端

1. **注册账号**：选择角色（家长/孩子）并注册
2. **添加任务**：创建学习任务，设置积分奖励
3. **添加习惯**：设置需要培养的好习惯
4. **完成打卡**：每天完成任务和习惯打卡
5. **领养宠物**：用积分领养并照顾电子宠物
6. **查看统计**：在积分管理页面查看学习数据

## 🔐 安全性

- 使用 Supabase Auth 进行身份认证
- 所有数据操作都经过 RLS 策略验证
- 用户只能访问自己的数据
- 密码加密存储

## 🎮 游戏化设计

- **积分系统**：完成任务和习惯获得积分
- **连续打卡**：习惯连续打卡天数越多，成就感越强
- **电子宠物**：用积分照顾宠物，培养责任感
- **等级系统**：宠物升级系统，激发持续参与

## 📱 移动端支持

- 响应式设计，完美适配手机
- 底部导航栏，方便单手操作
- 可添加到主屏幕（PWA）

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 License

MIT

## 👨‍💻 开发者

由小白 AI 助手开发

---

**让学习变得更有趣！** 🎉
