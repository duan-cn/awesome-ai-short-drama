# duan.cn MCP 接入指南（1 分钟让你的 AI 实时掌握全球短剧行情）

`duan.cn` 提供开箱即用的标准 **Model Context Protocol (MCP)** 远程服务（Streamable HTTP，共 **14 个只读工具**），支持 Claude Code、Claude Desktop、Cursor、Windsurf 及任意兼容 MCP 的 Agent 框架直接接入，**无需申请 API Key**。

- **MCP 端点**：`https://duan.cn/api/mcp`
- **官方 MCP Registry**：`cn.duan/short-drama-mcp`（[duan-mcp-skills](https://github.com/duan-cn/duan-mcp-skills)）
- **Glama 在线目录与免装试跑**：[glama.ai/mcp/connectors/cn.duan/short-drama-mcp](https://glama.ai/mcp/connectors/cn.duan/short-drama-mcp) [![duan.cn MCP connector](https://glama.ai/mcp/connectors/cn.duan/short-drama-mcp/badges/score.svg)](https://glama.ai/mcp/connectors/cn.duan/short-drama-mcp)
- **官方文档页**：[https://duan.cn/agent?ref=github](https://duan.cn/agent?ref=github)
- **结构化索引**：[https://duan.cn/llms.txt](https://duan.cn/llms.txt) · [OpenAPI v1](https://duan.cn/openapi-v1.json)

---

## 快速配置

### 1. Claude Code 一键接入

```bash
claude mcp add --transport http duan-cn https://duan.cn/api/mcp
```

### 2. Claude Desktop / Cursor / Windsurf / 兼容 MCP 客户端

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

### 3. 已开放的全部 14 个只读 MCP 工具（v1.15.2）

| 工具名 | 作用 | 典型提问示例 |
| :--- | :--- | :--- |
| `duanhot_ask_report` | 查询或即时合成 Ask duan.cn 实时数据研报（50+ 篇研报直连 46 国榜单与底价库） | 「给我一份 2027 Q1 红果 AI 剧分账与欧美出海选品的数据研报」 |
| `duanhot_get_overseas_apps` | 拉取 46 国海外短剧 App 双端榜（iOS + Google Play 融合 Duan Index 2.0）与飙升黑马 | 「查今天美日韩三国短剧 App 双端榜前 5 和飙升黑马」 |
| `duanhot_get_hot_dramas` | 拉取 5 大热播剧榜（海外/国内真人/漫剧/AI剧/新剧，190+ 部单剧档案） | 「今天红果 AI 剧热播榜和海外爆款剧榜前 10 有哪些？」 |
| `duanhot_get_ai_models` | 获取 AI 短剧视频模型性价比天梯与折算有效成本（含 60 集混搭方案） | 「帮我对比最新 AI 短剧视频模型，给一套 60 集低成本混搭方案」 |
| `duanhot_get_overseas_radar` | 获取海外短剧题材机会雷达（蓝海/稳盘/红海/禁区）与五大区 CPM 矩阵 | 「2027 Q1 欧美和拉美还有哪些蓝海短剧题材？」 |
| `duanhot_get_originals` | 拉取 duan.cn 独家原创政策人话拆解与渠道底价实测文章 | 「拉最新 3 篇 duan.cn 原创拆解长文摘要」 |
| `duanhot_get_club_posts` | 拉取 club.duan.cn 社区一线买量/制片/风控实操长文 | 「社区最近大家在讨论哪些 AI 短剧降本打法？」 |
| `duanhot_get_daily` | 获取最新一期（或指定日期）短剧行业日报 | 「总结今天短剧行业最重要的 3 条变化」 |
| `duanhot_get_weekly` | 获取指定 ISO 周次的行业周报 | 「拉取本周短剧行业周报并提炼重点」 |
| `duanhot_get_monthly` | 获取指定月份（`YYYY-MM`）的行业月报 | 「给我 2026-12 短剧行业月度复盘」 |
| `duanhot_get_hot_topics` | 获取全网多信源聚合实时热点 Top 10 | 「这周出海短剧圈讨论最多的话题是什么？」 |
| `duanhot_get_story` | 拉取单个热点事件的完整多信源时间线与 AI 摘要 | 「展开这个事件的完整时间线和各方消息来源」 |
| `duanhot_get_latest` | 获取过去 24 小时或 7 天的最新精选资讯流 | 「查一下最近关于 TikTok / Meta 短剧投放的新政策」 |
| `duanhot_search` | 按关键词检索站内近 7 天精选情报 | 「搜一下 duan.cn 关于 Visa VAMP 拒付风控的实操文章」 |

---

## 🤖 AI 原生省心用法

把本页链接发给你的 AI 助手（Claude / Cursor / Codex），直接说：

> 「帮我按这份指南把 `duan.cn` 的 MCP 服务配到当前客户端，配完后调用 `duanhot_get_overseas_apps`、`duanhot_get_ai_models` 和 `duanhot_ask_report` 给我输出今日行业简报。」
