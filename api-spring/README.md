# Todo API（Spring Boot）

与 `api/`（Express）相同的 REST 接口，默认端口 **4000**，数据保存在 `data/todos.json`。

## 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/health` | 健康检查 `{ "ok": true }` |
| GET | `/api/todos` | 列表 |
| POST | `/api/todos` | 创建 |
| PATCH | `/api/todos/{id}` | 更新 |
| DELETE | `/api/todos/{id}` | 删除 |
| DELETE | `/api/todos/completed` | 清除已完成 |

## 运行

需要 **JDK 17+** 与 **Maven**：

```bash
cd api-spring
mvn spring-boot:run
```

或打包后运行：

```bash
mvn -q package
java -jar target/todo-api-0.0.1-SNAPSHOT.jar
```

## 连接前端

在仓库根目录 `.env.local` 中设置（与 Express 相同）：

```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

然后启动 Next.js：`npm run dev`。
