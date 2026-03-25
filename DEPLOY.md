# 📦 部署指南

本文档详细说明如何将学习打卡系统部署到生产环境。

## 🎯 部署选项

### 选项 1：Vercel（推荐）

Vercel 是最简单的部署方式，完全免费，自动 CI/CD。

#### 步骤：

1. **准备代码仓库**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo>
   git push -u origin main
   ```

2. **登录 Vercel**
   - 访问 [vercel.com](https://vercel.com)
   - 使用 GitHub 账号登录

3. **导入项目**
   - 点击 "New Project"
   - 选择你的 GitHub 仓库
   - 点击 "Import"

4. **配置环境变量**
   在 Vercel 项目设置中添加：
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

5. **部署**
   - 点击 "Deploy"
   - 等待构建完成
   - 访问生成的 URL

6. **自定义域名（可选）**
   - 在 Vercel 项目设置中添加自定义域名
   - 配置 DNS 记录

### 选项 2：Netlify

另一个优秀的静态网站托管平台。

#### 步骤：

1. **登录 Netlify**
   - 访问 [netlify.com](https://netlify.com)
   - 使用 GitHub 账号登录

2. **导入项目**
   - 点击 "New site from Git"
   - 选择你的 GitHub 仓库

3. **构建设置**
   - Build command: `npm run build`
   - Publish directory: `dist`

4. **环境变量**
   在 Site settings → Environment variables 中添加：
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

5. **部署**
   - 点击 "Deploy site"
   - 等待构建完成

### 选项 3：自托管（VPS/服务器）

如果你有自己的服务器，可以使用 Nginx 托管。

#### 步骤：

1. **构建项目**
   ```bash
   npm run build
   ```

2. **上传到服务器**
   ```bash
   scp -r dist/* user@your-server:/var/www/study-checkin/
   ```

3. **配置 Nginx**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       root /var/www/study-checkin;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

4. **重启 Nginx**
   ```bash
   sudo systemctl restart nginx
   ```

## 🗄️ Supabase 配置

### 1. 创建项目

1. 访问 [supabase.com](https://supabase.com)
2. 点击 "New Project"
3. 填写项目信息
4. 等待项目创建完成

### 2. 执行数据库 Schema

1. 打开 SQL Editor
2. 复制 `supabase/schema.sql` 的内容
3. 粘贴并执行

### 3. 启用 Email 认证

1. 进入 Authentication → Providers
2. 启用 Email provider
3. 配置邮件模板（可选）

### 4. 获取 API 密钥

1. 进入 Settings → API
2. 复制 `Project URL` 和 `anon public` key
3. 添加到环境变量

### 5. 配置 RLS 策略

Schema 已包含 RLS 策略，无需额外配置。

## 🔒 安全检查清单

- [ ] 环境变量已正确配置
- [ ] Supabase RLS 策略已启用
- [ ] 不要将 `.env` 文件提交到 Git
- [ ] 使用 HTTPS（Vercel/Netlify 自动提供）
- [ ] 定期更新依赖包

## 🚀 性能优化

### 1. 启用 Gzip 压缩

Vercel 和 Netlify 默认启用。

### 2. 图片优化

如果添加图片资源，使用 WebP 格式。

### 3. 代码分割

Vite 已自动处理代码分割。

### 4. CDN 加速

Vercel 和 Netlify 自带全球 CDN。

## 📊 监控和分析

### Vercel Analytics

1. 在 Vercel 项目中启用 Analytics
2. 安装依赖：
   ```bash
   npm install @vercel/analytics
   ```
3. 在 `main.tsx` 中添加：
   ```tsx
   import { Analytics } from '@vercel/analytics/react';
   
   <Analytics />
   ```

### Supabase 监控

1. 进入 Supabase Dashboard
2. 查看 Database → Logs
3. 监控 API 请求和错误

## 🐛 常见问题

### 1. 环境变量不生效

- 确保变量名以 `VITE_` 开头
- 重新构建项目
- 检查 Vercel/Netlify 环境变量配置

### 2. Supabase 连接失败

- 检查 URL 和 API Key 是否正确
- 确认 Supabase 项目状态正常
- 检查浏览器控制台错误信息

### 3. RLS 策略错误

- 确认已执行完整的 schema.sql
- 检查用户是否已登录
- 查看 Supabase Logs

### 4. 构建失败

- 检查 Node.js 版本（推荐 18+）
- 清除缓存：`rm -rf node_modules package-lock.json && npm install`
- 查看构建日志

## 📱 PWA 配置（可选）

如果想让应用可以安装到手机主屏幕：

1. 安装 PWA 插件：
   ```bash
   npm install vite-plugin-pwa -D
   ```

2. 配置 `vite.config.ts`：
   ```ts
   import { VitePWA } from 'vite-plugin-pwa'
   
   export default defineConfig({
     plugins: [
       react(),
       VitePWA({
         registerType: 'autoUpdate',
         manifest: {
           name: '学习打卡',
           short_name: '打卡',
           description: '学习打卡和习惯养成应用',
           theme_color: '#2563eb',
           icons: [
             {
               src: 'icon-192.png',
               sizes: '192x192',
               type: 'image/png'
             },
             {
               src: 'icon-512.png',
               sizes: '512x512',
               type: 'image/png'
             }
           ]
         }
       })
     ]
   })
   ```

## 🎉 部署完成

部署完成后，访问你的应用 URL，注册账号开始使用！

如有问题，请查看：
- Vercel 文档：https://vercel.com/docs
- Supabase 文档：https://supabase.com/docs
- 项目 Issues：<your-github-repo>/issues
