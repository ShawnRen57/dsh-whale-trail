const repo = 'https://github.com/ShawnRen57/dsh-whale-trail';
const number = value => value.toLocaleString('en-US');
const percentage = (value, total) => total ? (value * 100 / total).toFixed(1) + '%' : '—';

// Widths measured at 11px Verdana. Keep the glyphs centered even with a fallback font.
function badge(label, labelWidth, count, color) {
  if (!Number.isSafeInteger(count) || count < 0) throw Error('Invalid download count');
  const value = number(count);
  const valueWidth = String(count).length * 7 + (value.length - String(count).length) * 4;
  const split = labelWidth + 10, width = split + valueWidth + 10;
  const name = label + ': ' + value;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${name}">
  <title>${name}</title>
  <g shape-rendering="crispEdges">
    <rect width="${split}" height="20" fill="#555"/>
    <rect x="${split}" width="${width - split}" height="20" fill="${color}"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="${split / 2}" y="14" textLength="${labelWidth}" lengthAdjust="spacingAndGlyphs">${label}</text>
    <text x="${(width + split) / 2}" y="14" textLength="${valueWidth}" lengthAdjust="spacingAndGlyphs">${value}</text>
  </g>
</svg>
`;
}

export function renderBadges(latest) {
  return {
    'total.svg': badge('Downloads', 60, latest.total, '#087967'),
    'github.svg': badge('GitHub downloads', 100, latest.github.total, '#087d9a'),
    'npm-30d.svg': badge('npm 30d', 49, latest.npm.last30, '#b83232'),
  };
}

function versionRows(versions, total) {
  const entries = Object.entries(versions).sort(([a,x], [b,y]) => y - x || a.localeCompare(b, 'en'));
  const rows = entries.map(([version, count]) => {
    // Only package identifiers may appear in the generated Markdown.
    if (!/^[\w.+-]+$/.test(version)) throw Error('Unexpected version label');
    return '| `' + version + '` | ' + number(count) + ' | ' + percentage(count, total) + ' |';
  });
  return rows.length ? rows.join('\n') : '| — | — | — |';
}

export function renderReport(snapshots, daily) {
  const {capturedAt, github, npm, total} = snapshots.at(-1);
  const captured = new Date(capturedAt).toISOString().slice(0, 16).replace('T', ' ');
  const recent = daily.slice(-7);
  const peak = Math.max(1, ...recent.map(item => item.downloads));
  const trend = recent.map(({day, downloads}) => {
    const bars = downloads ? Math.max(1, Math.round(12 * downloads / peak)) : 0;
    return '| ' + day + ' | ' + number(downloads) + ' | ' + '▰'.repeat(bars) + ' |';
  });
  const npmVersions = npm.versions ? `| npm · 近 7 天 / Last 7 days | 下载 / Downloads | 占比 / Share |
| :--- | ---: | ---: |
${versionRows(npm.versions, npm.last7)}` :
    '本次未取得可比的 npm 版本数据。 / No matching npm version breakdown was available.';

  return `# 鲸迹 · Whale Trail

[返回项目 / Project](${repo}) · [在线试玩 / Play](https://shawnren57.github.io/dsh-whale-trail/) · [安装 / Install](${repo}#install)

## 下载统计 · Downloads

GitHub 更新于 / Captured **${captured} UTC**　·　npm 截至 / Through **${npm.through} UTC**

| 渠道 / Source | 累计下载 / All time | 占比 / Share |
| :--- | ---: | ---: |
| [GitHub Releases](${repo}/releases) | ${number(github.total)} | ${percentage(github.total, total)} |
| [npm](https://www.npmjs.com/package/dsh-whale-trail) | ${number(npm.total)} | ${percentage(npm.total, total)} |
| **合计 / Total** | **${number(total)}** | ${percentage(total, total)} |

## npm 近期趋势 · Recent npm activity

近 7 天 / Last 7 days　**${number(npm.last7)}**　·　近 30 天 / Last 30 days　**${number(npm.last30)}**

| 日期 / UTC | 下载 / Downloads | 相对峰值 / Relative to peak |
| :--- | ---: | :--- |
${trend.join('\n')}

## 版本分布 · Versions

| GitHub · 累计 / All time | 下载 / Downloads | 占比 / Share |
| :--- | ---: | ---: |
${versionRows(github.versions, github.total)}

${npmVersions}

## 统计说明 · How to read the numbers

- GitHub 只统计公开发布的鲸迹 \`.tgz\` 安装包，排除校验文件、图片、源码归档和克隆。GitHub 提供累计值，本站从 ${snapshots[0].date} 起保存快照，无法还原更早的每日增量。
- npm 统计全部版本，包含发布占位包 \`0.0.0-stage\`。近 7 天与近 30 天的下载已计入累计值。[npm 的版本明细](https://github.com/npm/registry/blob/main/docs/download-counts.md)只覆盖最近 7 天。
- 两个渠道相加得到下载次数。更新、重复下载和自动请求都可能计入，无法据此推算独立用户数或区分各插件市场。

GitHub counts Whale Trail \`.tgz\` assets from public releases only. Daily snapshots begin on ${snapshots[0].date}. Earlier daily GitHub counts are unavailable. npm includes every version, including the staging placeholder \`0.0.0-stage\`. Both rolling windows are already included in the total. npm only provides version counts for the last seven days.

Updates, repeat downloads and automated traffic may all count. These figures cannot identify unique users or individual plugin markets.

[最新快照 / Latest](latest.json) · [每日快照 / CSV](daily.csv) · [历史记录 / History](history.json) · [npm 每日数据 / Daily](npm-daily.json)
`;
}
