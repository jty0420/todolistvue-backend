# 待办清单 Monorepo

全栈待办应用：Next.js 前端 + Express 后端，推送到 [git-demo](https://github.com/jty0420/git-demo)。

```
.
├── api/          # Express 后端 (端口 4000)
├── src/          # Next.js 前端 (端口 3000)
└── public/
```

## 功能

- 添加、编辑、删除、完成标记
- 筛选：全部 / 进行中 / 已完成
- 优先级、截止日期、深色模式
- 后端 API 持久化（`api/data/todos.json`）

## 开发

**1. 启动后端**

```bash
cd api
npm install
npm run dev
```

API：http://localhost:4000

**2. 启动前端**（仓库根目录）

```bash
npm install
cp .env.local.example .env.local   # 可选
npm run dev
```

前端：http://localhost:3000

页脚绿点表示已连接后端。

## 构建（仅前端）

```bash
npm run build
npm start
```
