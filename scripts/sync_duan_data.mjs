#!/usr/bin/env node
/**
 * Daily data sync for awesome-ai-short-drama.
 * Fetches public read-only endpoints from duan.cn and updates the LIVE sections in README.md.
 * Zero private logic, zero credentials required.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const README_PATH = path.join(ROOT, "README.md");
const DATA_DIR = path.join(ROOT, "data");
const SNAPSHOT_PATH = path.join(DATA_DIR, "latest-snapshot.json");
const BASE_URL = (process.env.DUAN_API_BASE || "https://duan.cn").replace(/\/+$/, "");

async function fetchJson(endpoint, retries = 3) {
  const url = `${BASE_URL}${endpoint}`;
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "awesome-ai-short-drama-sync/1.0 (+https://github.com/duan-cn/awesome-ai-short-drama)",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} fetching ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 800 * attempt));
      }
    }
  }
  throw lastErr;
}

function escapeCell(value) {
  return String(value ?? "—").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function replaceBlock(content, marker, replacement) {
  const start = `<!-- ${marker}:START -->`;
  const end = `<!-- ${marker}:END -->`;
  const startIdx = content.indexOf(start);
  const endIdx = content.indexOf(end);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Marker ${marker} not found in README.md`);
  }
  return `${content.slice(0, startIdx + start.length)}\n${replacement.trim()}\n${content.slice(endIdx)}`;
}

function bjtTimestamp() {
  const now = new Date(Date.now() + 8 * 3600_000);
  return now.toISOString().slice(0, 16).replace("T", " ") + " (UTC+8)";
}

function renderModelsTable(modelsPayload) {
  const items = Array.isArray(modelsPayload?.items) ? modelsPayload.items : [];
  if (!items.length) {
    return "> 暂无公开模型数据，详见 [duan.cn/rankings/models](https://duan.cn/rankings/models?ref=github)。";
  }
  const top = items.slice(0, 10);
  const lines = [
    `_最后同步：${bjtTimestamp()} · 数据源：[duan.cn AI 模型性价比总榜](https://duan.cn/rankings/models?ref=github)_`,
    "",
    "| 排名 | 模型 | 厂商 | 综合分 | 折算有效成本 (元/分) | 抽卡系数 | 定位 / 最适合短剧环节 |",
    "| :---: | :--- | :--- | :---: | :---: | :---: | :--- |",
  ];
  top.forEach((m, idx) => {
    const rank = m.rank ?? idx + 1;
    const score = typeof m.duanScore === "number" ? m.duanScore.toFixed(1) : "—";
    const effMin = typeof m.effectiveCnyPerMin === "number" ? `¥${Math.round(m.effectiveCnyPerMin)}/分` : "—";
    const reroll = typeof m.rerollFactor === "number" ? `${m.rerollFactor.toFixed(2)}x` : "—";
    const fit = m.bestFor || m.tierTag || "综合制片";
    lines.push(
      `| ${rank} | **${escapeCell(m.name)}** | ${escapeCell(m.vendor)} | **${escapeCell(score)}** | ${escapeCell(effMin)} | ${escapeCell(reroll)} | ${escapeCell(fit)} |`,
    );
  });
  return lines.join("\n");
}

function renderRadarTable(radarPayload) {
  const q = radarPayload?.quadrants || {};
  const list = [
    ...(Array.isArray(q.blueOcean) ? q.blueOcean : []),
    ...(Array.isArray(q.steadyCore) ? q.steadyCore.slice(0, 2) : []),
    ...(Array.isArray(q.redOcean) ? q.redOcean.slice(0, 1) : []),
    ...(Array.isArray(q.prohibited) ? q.prohibited.slice(0, 1) : []),
  ];
  if (!list.length) {
    return "> 完整海外题材机会与红海预警见 [duan.cn 出海选品雷达](https://duan.cn/rankings/dramas?board=overseas_hot&ref=github)。";
  }
  const lines = [
    `_最后同步：${bjtTimestamp()} · 数据源：[duan.cn 海外题材机会雷达](https://duan.cn/rankings/dramas?board=overseas_hot&ref=github)_`,
    "",
    "| 题材方向 | 象限判断 | 潜力 / 拥挤度 | 目标市场 | 实操建议 |",
    "| :--- | :---: | :---: | :--- | :--- |",
  ];
  list.slice(0, 8).forEach((t) => {
    const badge = t.quadrantLabel || t.quadrant || "观察";
    const metrics = `${t.potentialScore ?? "—"} / ${t.crowdingScore ?? "—"}`;
    const markets = Array.isArray(t.targetMarkets) ? t.targetMarkets.slice(0, 3).join("·") : "海外主流区";
    const advice = t.actionTip || t.why || "查看站内详细拆解";
    lines.push(
      `| **${escapeCell(t.name)}** | ${escapeCell(badge)} | ${escapeCell(metrics)} | ${escapeCell(markets)} | ${escapeCell(advice)} |`,
    );
  });
  return lines.join("\n");
}

function renderHotTopics(hotPayload) {
  const topics = Array.isArray(hotPayload?.items) ? hotPayload.items : [];
  if (!topics.length) {
    return "> 完整行业热点见 [duan.cn/hot](https://duan.cn/hot?ref=github)。";
  }
  const lines = [
    `_最后同步：${bjtTimestamp()} · 数据源：[duan.cn 实时热点榜](https://duan.cn/hot?ref=github)_`,
    "",
  ];
  topics.slice(0, 6).forEach((item, idx) => {
    const title = escapeCell(item.title || "热点动态");
    const rawUrl = item.links?.story || item.links?.aihot || "https://duan.cn/hot";
    const link = rawUrl.includes("?") ? `${rawUrl}&ref=github` : `${rawUrl}?ref=github`;
    const srcCount = item.sourceCount ? `（${item.sourceCount} 个信源追踪）` : "";
    lines.push(`${idx + 1}. **[${title}](${link})** ${srcCount}`);
  });
  return lines.join("\n");
}

async function main() {
  const [modelsRes, radarRes, hotRes] = await Promise.allSettled([
    fetchJson("/api/site/rankings/models"),
    fetchJson("/api/site/rankings/overseas-radar"),
    fetchJson("/api/v1/hot-topics"),
  ]);

  const models = modelsRes.status === "fulfilled" ? modelsRes.value : null;
  const radar = radarRes.status === "fulfilled" ? radarRes.value : null;
  const hot = hotRes.status === "fulfilled" ? hotRes.value : null;

  if (!models && !radar && !hot) {
    console.error("All public endpoints failed:", {
      models: modelsRes.reason?.message,
      radar: radarRes.reason?.message,
      hot: hotRes.reason?.message,
    });
    process.exit(1);
  }

  let readme = fs.readFileSync(README_PATH, "utf8");
  if (models) readme = replaceBlock(readme, "LIVE_AI_MODELS", renderModelsTable(models));
  if (radar) readme = replaceBlock(readme, "LIVE_OVERSEAS_RADAR", renderRadarTable(radar));
  if (hot) readme = replaceBlock(readme, "LIVE_DAILY_HOT", renderHotTopics(hot));
  fs.writeFileSync(README_PATH, readme, "utf8");

  const radarItems = [
    ...(radar?.quadrants?.blueOcean ?? []),
    ...(radar?.quadrants?.steadyCore ?? []),
    ...(radar?.quadrants?.redOcean ?? []),
    ...(radar?.quadrants?.prohibited ?? []),
  ];

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(
    SNAPSHOT_PATH,
    JSON.stringify(
      {
        syncedAt: new Date().toISOString(),
        source: BASE_URL,
        modelsUpdatedAt: models?.updatedAt ?? null,
        modelsCount: Array.isArray(models?.items) ? models.items.length : 0,
        radarCount: radarItems.length,
        hotTopicsCount: Array.isArray(hot?.items) ? hot.items.length : 0,
        models: (models?.items ?? []).slice(0, 15).map((m) => ({
          rank: m.rank,
          slug: m.slug,
          name: m.name,
          vendor: m.vendor,
          tierTag: m.tierTag,
          duanScore: m.duanScore,
          effectiveCnyPerMin: m.effectiveCnyPerMin,
          rerollFactor: m.rerollFactor,
          bestFor: m.bestFor,
        })),
        overseasRadar: radarItems.map((r) => ({
          id: r.id,
          name: r.name,
          quadrant: r.quadrant,
          quadrantLabel: r.quadrantLabel,
          potentialScore: r.potentialScore,
          crowdingScore: r.crowdingScore,
          targetMarkets: r.targetMarkets,
          actionTip: r.actionTip,
        })),
        hotTopics: (hot?.items ?? []).slice(0, 10).map((h) => ({
          rank: h.rank,
          title: h.title,
          sourceCount: h.sourceCount,
          url: h.links?.story || h.links?.aihot || "https://duan.cn/hot",
          latestAt: h.latestAt,
        })),
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );

  console.log("Synced successfully:", {
    models: Array.isArray(models?.items) ? models.items.length : 0,
    radar: radarItems.length,
    hot: Array.isArray(hot?.items) ? hot.items.length : 0,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
