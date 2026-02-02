<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1wSC3wnGk9Dvz3-uuR_nf7TbBgq6YJiFi

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
   
   
   # AI 应用部署指南（本地 + Vercel）
本指南支持 **本地开发运行** 和 **Vercel 线上部署** 两种方式，适配 Node.js 项目，步骤简洁可直接复制到项目 README。

## 一、 本地部署
### 前置条件
安装 Node.js **LTS 版本**，验证安装：
```bash
node -v && npm -v
```
出现版本号即安装成功。

### 部署步骤
1.  **获取代码**
    下载项目压缩包，解压至目标目录（如 `Desktop/my-ai-app`），终端进入该目录：
    ```bash
    cd 你的项目路径
    ```
    Windows 可直接在项目文件夹地址栏输入 `cmd` 快速打开终端。

2.  **安装依赖**
    ```bash
    npm install
    ```

3.  **配置 Gemini API 密钥**
    - 前往 [Google AI Studio API Key 页面](https://makersuite.google.com/app/apikey) 创建并复制 API Key
    - 在项目根目录创建 `.env.local` 文件（无 `.txt` 后缀），写入：
    ```bash
    GEMINI_API_KEY=你的API密钥
    ```

4.  **启动应用**
    ```bash
    npm run dev
    ```

5.  **访问应用**
    浏览器打开 `http://localhost:3000`（或终端提示的其他端口）

## 二、 Vercel 线上部署
### 前置准备（关键：防止密钥泄露）
1.  项目根目录确保存在 `.gitignore` 文件，无则新建，写入以下内容：
    ```
    node_modules
    .env.local
    .env
    ```
2.  将代码上传至 **GitHub 仓库**（推荐 GitHub Desktop 或 Git 命令行）

### 部署步骤
1.  **导入项目到 Vercel**
    - 登录 [Vercel 官网](https://vercel.com/)（推荐 GitHub 账号快捷登录）
    - 控制台点击 `Add New -> Project`，导入目标 GitHub 仓库

2.  **配置环境变量**
    展开 `Environment Variables` 栏，手动添加密钥：
    - Key: `GEMINI_API_KEY`
    - Value: 你的 Gemini API 密钥
    点击 `Add` 保存。

3.  **开始部署**
    保持其他配置默认，点击 `Deploy`，等待 1-2 分钟，部署成功后会生成线上访问地址（如 `https://your-project.vercel.app`）

## 三、 常见问题排查
| 报错信息 | 解决方法 |
| ---- | ---- |
| `'npm' 不是内部或外部命令` | 重新安装 Node.js 并重启电脑 |
| `EADDRINUSE: address already in use` | 关闭占用端口的程序，或修改项目启动端口 |
| `API Key invalid` | 检查 `.env.local` 文件名是否正确，密钥是否复制完整 |
| Vercel 部署 Build Failed | 项目设置中修改 Build Command 为 `next build --no-lint` 绕过 ESLint 校验 |
| Vercel 应用 500 错误 | 检查 Vercel 环境变量名称是否为 `GEMINI_API_KEY`，值无多余空格 |
