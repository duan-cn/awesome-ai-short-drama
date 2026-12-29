# duan.cn MCP 接入指南（1 分钟让你的 AI 实时掌握短剧行情）

`duan.cn` 提供开箱即用的标准 **Model Context Protocol (MCP)** 服务，支持 Claude Desktop、Cursor、Windsurf 及任意兼容 MCP 的 Agent 框架直接接入，**无需申请 API Key**。

- **MCP 端点**：`https://duan.cn/api/mcp`
- **官方文档页**：[https://duan.cn/agent?ref=github](https://duan.cn/agent?ref=github)
- **结构化索引**：[https://duan.cn/llms.txt](https://duan.cn/llms.txt)

---

## 快速配置

### 1. Claude Desktop / Cursor / 兼容 MCP 客户端

将以下配置添加到你的 `mcpServers` 中（完整示例见 [claude_desktop_config.example.json](./claude_desktop_config.example.json)）：

```json
{
  "mcpServers": {
    "duan-cn": {
      "url": "https://duan.cn/api/mcp"
    }
  }
}
```

### 2. 已开放的核心 MCP 工具

| 工具名 | 作用 | 典型提问示例 |
| :--- | :--- | :--- |
| `duanhot_get_ai_models` | 获取 AI 短剧视频模型性价比天梯与参考价 | 「帮我对比最新 AI 短剧视频模型，给一套 60 集低成本混搭方案」 |
| `duanhot_get_daily` | 获取最新一期短剧行业日报 | 「总结今天短剧行业最重要的 3 条变化」 |
| `duanhot_get_hot_topics` | 获取全网高热度行业话题 | 「这周出海短剧圈讨论最多的话题是什么？」 |
| `duanhot_get_latest` | 获取最新精选资讯流 | 「查一下最近关于 TikTok / Meta 短剧投放的新政策」 |
| `duanhot_search` | 按关键词检索站内精选历史 | 「搜一下 duan.cn 关于 Visa VAMP 拒付风控的实操文章」 |
| `duanhot_get_weekly` | 获取行业周报 | 「拉取本周短剧行业周报并提炼重点」 |

---

## 🤖 AI 原生省心用法

把本页链接发给你的 AI 助手（Claude / Cursor / Codex），直接说：

> 「帮我按这份指南把 `duan.cn` 的 MCP 服务配到当前客户端，配完后调用 `duanhot_get_ai_models` 和 `duanhot_get_daily` 给我输出今日行业简报。」
