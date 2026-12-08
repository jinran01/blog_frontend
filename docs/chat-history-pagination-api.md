# 公共聊天室历史消息游标分页接口规范

## 1. 接口说明

- **接口路径**：`GET /api/v1/chat/history`
- **用途**：聊天室打开时加载最新一页历史消息；用户向上滚动到顶部时，携带当前最早一条消息的 `id`（`beforeId`）拉取更早的历史记录。
- **兼容性**：不传 `beforeId` 时默认返回最新一页，平滑替代原全量接口。

---

## 2. 请求参数（Query）

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| `beforeId` | `Long` | 否 | `null` | 游标 ID。首次加载不传；向上懒加载时传当前列表**最早一条消息的 `id`**，后端仅查询 `id < beforeId` 的更早消息 |
| `size` | `Integer` | 否 | `20` | 每次拉取条数，后端需限制范围 `1 ~ 50`（防止恶意传大值拖垮内存） |

**请求示例：**

- 首次进入聊天室：`GET /api/v1/chat/history?size=20`
- 向上滚动加载更早记录：`GET /api/v1/chat/history?beforeId=1024&size=20`

---

## 3. 响应结构（JSON）

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [
      {
        "id": 1005,
        "username": "Fiee",
        "content": "这是一条更早的文本消息",
        "isAudio": 0,
        "duration": 0,
        "createTime": "2026-12-08 19:20:15"
      },
      {
        "id": 1006,
        "username": "Ctrl_Explorer",
        "content": "https://oss.example.com/voice/voice_1733656815.mp3",
        "isAudio": 1,
        "duration": 6,
        "createTime": "2026-12-08 19:21:03"
      }
    ],
    "hasMore": true,
    "nextBeforeId": 1005
  }
}
```

### 字段说明

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `data.records` | `Array<ChatMessageVO>` | 本次返回的消息列表，**必须按时间正序（`id ASC`，旧消息在前、新消息在后）排列** |
| `data.hasMore` | `Boolean` | 是否还有更早的历史消息（`false` 时前端停止触发顶部加载） |
| `data.nextBeforeId` | `Long \| null` | 下一页游标值（即 `records[0].id`；当 `records` 为空或 `hasMore=false` 时为 `null`） |

### 单条消息 `ChatMessageVO` 字段

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | `Long` | 消息唯一递增主键（用于游标分页与前端去重） |
| `username` | `String` | 发送者用户名/昵称 |
| `content` | `String` | 文本内容，或语音消息的公网音频 URL |
| `isAudio` | `Integer / Boolean` | `0`（文本）/ `1`（语音） |
| `duration` | `Integer` | 语音时长（秒），文本消息为 `0` 或 `null` |
| `createTime` | `String` | 发送时间（建议格式 `YYYY-MM-DD HH:mm:ss`） |

---

## 4. 后端查询与排序逻辑（核心注意）

> **为什么不用 `OFFSET` 分页？**  
> 聊天室在浏览过程中会不断有新消息写入，用 `LIMIT offset, size` 会导致翻页时消息重复或漏掉；使用 **`beforeId` 游标分页** 既能彻底避免重复，又能直接命中主键 `id` 索引，查询性能稳定。

### 推荐 SQL（多查 1 条判断 `hasMore`）

```sql
SELECT id, username, content, is_audio, duration, create_time
FROM t_chat_message
WHERE (#{beforeId} IS NULL OR id < #{beforeId})
ORDER BY id DESC
LIMIT #{sizePlusOne}; -- 传入 size + 1
```

### Java（Spring Boot / MyBatis-Plus）处理步骤

1. 参数校验：`int limit = Math.min(Math.max(size == null ? 20 : size, 1), 50);`
2. 按 `id DESC` 查询 `limit + 1` 条数据；
3. 判断 `boolean hasMore = list.size() > limit;`；
4. 若 `hasMore == true`，截取前 `limit` 条：`list = list.subList(0, limit);`；
5. **反转列表为正序（旧 → 新）**：`Collections.reverse(list);`；
6. 计算 `Long nextBeforeId = (hasMore && !list.isEmpty()) ? list.get(0).getId() : null;`；
7. 封装返回 `{ records: list, hasMore, nextBeforeId }`。

---

## 5. 鉴权与异常约定

- **已登录用户**：携带 `Authorization` 请求头正常返回 `code: 200`；
- **未登录/Token 失效**：
  - 若业务允许游客只读历史记录，直接返回 `code: 200`；
  - 若业务要求登录才能看历史记录，返回 `code: 401`（前端已做静默处理，不会在点开聊天室时强制弹窗打断浏览）。
