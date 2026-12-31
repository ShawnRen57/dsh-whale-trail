# Whale Trail 开发与实现说明

本文对应 **v5.0.0**，记录成就证据、宿主接入与旧档迁移。安装和使用方法见 [README](../README.md)。

网页版试玩的构建与发布见 [demo/README.md](../demo/README.md)，可独立于宿主开发。

## 海域生长

[六种外观与触发规则](changes/2026-12-31-whale-trail-v5.md)由 `src/return-voyage.ts` 和 `src/reef-history.ts` 在同一遍完成轮次扫描中生成。HUD 只用当前轮数和外观标记判断是否重新取快照。浏览器端按档案隔离，`src/pixel/living-reef.ts` 复用水族馆时钟。生长显示偏好、特别伙伴与时光相册保存在设备本地。历史回放不写安家、收益、共栖或访客数据。

## 环境与构建

开发要求 **Node.js 24 或更高版本**。宿主 SDK 从本机已安装的 Harness 发行包只读准备，不随公开仓库或插件包分发。

```sh
npm ci --legacy-peer-deps --ignore-scripts
node scripts/prepare-local-dev.mjs
npm test
npm run typecheck
npm run build
npm pack --ignore-scripts
```

`prepare-local-dev.mjs` 当前从 macOS 已安装的 DeepSeek Harness 应用读取依赖，保存到忽略提交的 `vendor/`，并建立开发依赖链接；不会修改应用安装包。已有 `vendor/` 时不自动覆盖，因此切换宿主版本后需要主动核对开发 SDK，不能把旧缓存当成当前发行版。

`npm test` 会构建生产包和测试用 UI，再运行自动测试。覆盖范围包括完整回合计数、成功工具归因、历史去重、旧版迁移、备份原子合并、章节奖励、外观约束、隐藏信息隔离、菜单注入、页面几何降级、动画清理和商店交易。自动测试不替代真实宿主的点击、布局与下载验收。

Host 构建为 ESM，Client 为宿主支持的 lazy-CJS factory；Client 的外部运行依赖限于 React、React DOM 与 Zod。CSS 作为文本打包。`lib/` 是生成产物，`lib/build-info.json` 记录构建信息与 SDK 契约目标。

从 GitHub 直接安装时不依赖构建脚本。发布前运行 `npm run build`，随源码同步 `lib/` 内的运行入口、索引的 source map、`companion-source.json` 和 `sprites/*.webp`。在干净目录打包，禁止把本机桌面伙伴清单 `lib/desktop-manifest.json` 放入公共发行包。开发时保留已安装的本机清单即可。

已安装列表从 `locale/*.json` 的 `meta.title`、`meta.description` 和 `package.json` 的 `icon` 取值。保留英文入口和资源导出。小图标的源文件为 `assets/whale-trail-icon.svg`，用 `sharp` 渲染成透明的 256 × 256 `icon.png`，与市场图标共用。运行 `node --test tests/plugin-card.test.mjs` 可用宿主 SDK 验证这些资源。

从公共安装包创建 `install/vX.Y.Z` 快照，GitHub Release 和 npm 发布同一个 .tgz 文件。用干净的 DSH 档案验证 npm 安装成功后，运行 `node scripts/market-index.mjs <安装提交的完整 SHA> <公共安装包.tgz>`。脚本核对 npm 版本、仓库和 SHA-512，使用注册表的发布时间生成索引。省略安装包参数可生成使用 Git 固定提交的备用索引。将输出保存到 `market` 分支的 `index.json`，再从公开链接验证安装。Awesome DSH Plugin 的「发现」索引独立探测 npm，需要等待上游构建和缓存刷新。

图像工具使用开发依赖 `sharp`。`node scripts/materials.mjs` 从原始 PNG 生成 WebP、256px PNG 和物料总览。

## 功能与源文件

| 功能 | 主要位置 |
| --- | --- |
| 107 枚徽章目录、年度日历 | `assets/catalog.json`、`assets/calendar-2026.json`、`assets/calendar-2027.json` |
| 最小事实、计数、授予与迁移 | `src/engine.ts` |
| 20 章收藏、生物奖励与偏好校验 | `src/collection.ts` |
| Host 订阅、历史只读扫描、RPC | `src/index.ts`、`src/remote.ts` |
| 六个标签页与菜单入口 | `src/client/BadgeDialog.tsx`、`src/client/index.tsx` |
| 可选宿主能力、页面矩形、本地 modal 与偏好事件 | `src/client/platform.tsx` |
| [年度来信与协作深度](changes/2026-12-30-whale-trail-v4.1.md) | `src/year-tide.ts`、`src/letter-model.ts`、`src/client/YearTide.tsx` |
| 个人开缸、伙伴与相册 | `src/client/lagoon.ts`、`src/client/fish-friends.ts`、`src/client/tank-album.ts` |
| [年度航海护照](changes/2026-12-17-whale-trail-v4.md) | `src/voyage-year.ts`、`src/year-insights.ts`、`src/client/YearAtSea.tsx`、`src/client/year-poster.ts`、`src/client/year-watch.ts` |
| 回游、里程与特殊形态 | `src/return-voyage.ts`、`src/rare-tide.ts`、`src/client/VoyageLog.tsx`、`src/pixel/rare-art.ts` |
| 自由布景与分享 | `src/placements.ts`、`src/client/SceneDesk.tsx`、`src/client/scene-code.ts`、`src/client/ocean-capture.ts` |
| 共栖组合、昼夜和分层陈设 | `src/symbiosis.ts`、`src/pixel/tides.ts`、`src/pixel/reef-layout.ts` |
| 二维像素水族馆与场景绘制 | `src/pixel/`、`src/client/Aquarium.tsx` |
| 商店、产币与交易 | `src/shop-catalog.ts`、`src/economy.ts`、`src/ocean-ledger.ts` |
| 输入气泡与像素样式 | `src/client/composer-water.ts`、`src/client/style.css`、`src/pixel/scene.ts` |
| 本机显示屏与日历 | `src/client/PixelInstrument.tsx`、`src/client/work-settings.tsx`、`src/work-clock.ts` |
| 上游研究与许可记录 | [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) |

## 宿主兼容与界面接入

安装包通过 `dsh.bundle` 声明 `cordis.patch.yml`，CLI 将插件加入指定 profile。Host 订阅正式 Session 事件，通过 SessionPersistence 只读扫描可用历史；Client 通过严格的 Typert 请求交换快照、偏好与备份数据。

包未声明 `engines.dsh`。测试使用 0.2.1-rc.2、0.2.1-rc.3 的发行包核对基础布局契约。本轮桌面实机验证使用 macOS 上的 Harness 0.3.0-rc.2。可通过 `WHALE_TRAIL_RC2_SDK` 和 `WHALE_TRAIL_RC3_SDK` 指向各发行包的 `dsh-client-ui-conversation/lib/client.js` 来复验，相应版本的 `dsh-client-ui-layout` 应位于同一包目录层级。

### 账户菜单

`settings.launcher` 提供账户入口。对支持菜单包装的宿主，插件向现有菜单加入「我的徽章」。在账户启动器拥有子插槽的新版宿主，适配器识别展开的原生账户菜单，补上同级菜单项，关闭或卸载时清理。

### 页面水族馆

升级宿主后，先执行 `npm run check:host`，在 macOS 默认安装目录只读核对会话页、布局、账户和协议包。其他路径可使用 `npm run check:host -- /path/to/@deepseek-ai` 检查已解包的同一组模块。静态标记通过后还需在实际客户端验证账户菜单、新会话和切换到进行中对话的行为。

生产构建通过 `scripts/sprites.mjs` 将独立动作图集放到 `lib/sprites/`。宿主按 SHA-256 读取和校验，每张上限 3 MiB。客户端最多 3 个并发，复用相同请求，已编码数据按最近使用顺序保留约 10 MiB 的字符量。该上限不包括已解码画布和宿主开销。

插件通过 `shell.overlay` 列表插槽挂载显示层。只在唯一可见的 `[data-slot="main.conversation"] > [data-phase="hero"]` 中启用，读取 `[data-composer-seat]`、`[data-composer-card]` 及页头矩形避开原生控件。阶段进入对话或锚点失效时移除页面装饰。

开启水族馆时，插件给新对话容器附加局部样式属性，用 CSS 装饰原生输入区、工作区和模式选择。欢迎区只局部切换宿主的主文字颜色为白色，鲸鱼图形、悬停动画、标题排版和预览标签由 Harness 原组件渲染。输入事件只用于定位光标和触发气泡，中文组词确认后触发。原生编辑、菜单、键盘及发送行为由 Harness 处理。气泡的数量有上限，反应在本地场景内完成。关闭水族馆或切换页面后清理属性、监听器和动画。静水与系统减少动态设置会抑制连续动画。

显示屏开关独立于水族馆，按当前设备和档案保存。距本年结束按本地自然日计算，不含今天，12 月 31 日为 0 天。工资与排班使用同档案的本机存储，不随徽章备份迁移。

### 配置

Host 配置示例：

```yaml
- id: whale-trail
  config:
    profileId: personal
    timezone: Asia/Shanghai
    scanHistory: true
```

`dataRoot` 可指定成就数据目录；默认位于用户主目录的 `.dsh-whale-trail` 下，再按 `profileId` 分开保存。档案与成就时区写入账本后需保持一致；一台 Host 不会根据登录 UID 自动切换个人统计档案，因此不适用于多人共用同一 Host 且要求账户级隔离的场景。

验证独立环境时，既要隔离 Harness profile，也要显式指定独立的 `dataRoot` 与 `profileId`，并按验证范围决定是否关闭历史扫描。只隔离 `DSH_HOME` 不会改变插件默认的成就目录。

## 事件与计数

所有成就从最小事实推导，无打卡、领取、任务完成确认或撤销完成 RPC。

- **有效使用日**：顶层会话的明确人类非空输入，与实际文本回复或成功工具结果配对；按输入时间决定自然日，跨午夜回复不额外增加一天。后台输入与子代理不计。
- **完整对话轮次**：同一顶层 `turn/start` 中，人类有效直接输入获得可见 Agent 文本回复，并有匹配的 `turn/end reason.kind=completed`。一个回合最多计一次，排队合并输入不拆分；失败、中止、无可见回复不计。
- **Token**：读取 `assistant/message`、`assistant/attempt`、`compaction/summary` 的正式用量。优先采用完整 total，否则组合不重叠的输入、缓存读写与输出；不重复叠加 reasoning，不估算缺失用量，不读取 Token Meter 压力代替实际消耗。
- **日期与连续使用**：按固定时区计算累计、当前连续和最长连续；未来时间异常记录暂缓参与日期授予。当前连续允许从昨天接续。
- **节日**：使用离线年度文化日历，当前覆盖 2026 和 2027 年；不以调休或假期范围替代文化节日当天，后续年份需要更新。详见[日历来源](calendar-sources.md)。

事实按来源会话与原始序号去重，fork 继承、重复扫描和重复备份导入不会叠加计数。历史缺少完成状态或成功坐标时，只读回扫可补全；没有来源历史不能猜测。允许未知特征补全为已知；已知证据发生冲突则拒绝合并。

### 探索航迹：8 枚新增徽章

探索仅使用已正常闭合、由人类发起的顶层完整对话。对应规则为：

| 徽章 ID | 阈值与证据 |
| --- | --- |
| `exploration.tools.1/.3/.8` | 累计成功使用 1 / 3 / 8 种不同名称的工具 |
| `exploration.sessions.3/.10` | 在 3 / 10 个不同会话中完成正常对话 |
| `exploration.revisit.3/.7` | 同一会话中 3 / 7 个不同自然日的正常对话；无需连续 |
| `exploration.compaction.1` | 同会话成功压缩后，再次发生新的直接人类输入并正常完成对话 |

工具成功要求调用与结果唯一匹配 `callId`、回合和步骤，调用先于结果、位于完整回合内，且有明确成功标记、无错误。兼容已核对的 rc.2 嵌套 `tool-result` 与 rc.3 原生 `role: tool` 结果形态。未知名称、仅一次调用、错误结果、鲸迹自身工具、子代理与继承记录不能贡献探索进度。

压缩要求同一 `compactionId` 的开始、摘要和成功结束证据完整，所有者与顺序一致；随后是新的直接人类输入及完整回复。仅有摘要 Token 或后台续跑不构成该徽章的证据。

### 航海收藏册

20 章各收录 8 种生物。每章同时满足有效使用天数与完整对话轮次后自动完成。章节 ID 与奖励 ID 保持稳定，阈值与顺序见 [collection.ts](../src/collection.ts)。

## 水族馆偏好

`preferences.aquarium` 保存展示开关、可见生物、密度、速度、光照、减少动态设置及最多 5 套布景。页面与编辑器共用展示名单，上限为 160 种。安家名单、钱包、购买记录和已布置陈设由经济账本记录。全图鉴预览、回看和试摆不会写入共栖发现，观察记录可通过备份迁移。

### 四季之海与观察手册

- 自动天气由 `src/pixel/weather.ts` 根据本机日期、每 20 分钟的时间段和光照决定。节日场景通过 `src/client/seasons.ts` 使用徽章档案的时区及 2026、2027 日历。
- `src/client/WaterControls.tsx` 打开独立的观赏视图。临时切换预设、光照、天气和节日不写入真实布置。拍照只合成插件自己的画布，不截取宿主窗口。
- 每个档案独立使用本机存储。场景偏好存于 `whale-trail.seasons.v1.*`，首次观察的场景 ID 和时间戳存于 `whale-trail.journal.v2.*`。继续读取 `whale-trail.encounters.v1.*`，没有日期的旧发现保持原样。客户端在收到支持新接口的快照后将发现 ID 和首见时间镜像至本机账本，冲突时保留更早的可信时间。场景开关不参与同步。
- 节日回看依据当年节日徽章，跨年夜依据当年 12 月 31 日的有效使用记录。手动切换天气与沉浸观赏不会新增奇观发现。

## 账本、迁移与备份

SQLite 保存最小事实、来源身份、规则版本、档案与时区、设备身份、最早授予时间和外观偏好。事实不保留提示词、回复正文、工具参数、附件或凭据。目录与文件使用收紧的权限。

v4.0.0 沿用旧账本结构，有观察记录时使用 **`schema: 7`**，无记录时使用 **`schema: 6`**。两者均为 `rulesVersion: 5`。需要迁移自由布景时，请在两端使用 v4.0.0，旧版不识别布局和天气字段。本机外观选择与前台时长计数不进入备份。备份包含年度日历、目录哈希、最小事实、授予缓存、鱼缸偏好和海洋经济账本。外层为带 SHA-256 完整性校验的明文逻辑快照，校验和不构成加密或防作弊认证。

导入在暂存数据库先预演，用户确认后保存本地恢复快照，并在事务内合并和重算。损坏校验、无效结构、档案/时区/规则或已知事实冲突，不部分提交。重复导入保持幂等。

历史扫描成功后，在空闲至少 12 秒时尝试生成当天的自动副本。文件位于该档案账本同级的 `backups/`，自动副本滚动保留 7 份，合并前副本单独保存。写入前先校验逻辑快照，再以私有权限写入临时文件，回读后原子重命名。导入前先比较，预览期间本机进度变化要重新确认。薪资、排班、动画档位、攒币目标和会议状态不写入逻辑快照。

### 从旧版本升级

- 支持 schema 1–7 备份，按各版本的目录与日历校验，再从可核实事实推导新结果。
- 旧账本迁移至规则 4 前创建一致性 SQLite 快照。保留真实日期、用量事实和设备身份；旧手动确认与任务缓存不转换为完整对话，隐藏、对话和探索授予缓存也不能代替证据。
- 旧 10K / 100K Token 徽章不再展示、计数或写入新授予缓存，其真实使用事实继续保留。
- 旧事实缺少工具成功坐标时，保留为未知，后续来源历史可补全，不凭旧缓存授予探索徽章。

### 外观导入的合并规则

schema 4–7 导入时会核对已解锁生物与鱼缸选择。首次读取旧账本和导入旧备份时会移除旧版名片的签名及精选徽章。既有的徽章授予记录继续保留。

只有本机尚未保存 `preferences` 时，才采纳备份中的有效外观。已有本机偏好保留；schema 1 / 2 / 3 没有外观字段，不会清空偏好或章节进度。导入外观不能解锁任何奖励。

布景、光照及安家字段要求两端均使用 v3.1.0 或以上版本。合并时按时间重放安家、购买与陈设记录，余额和当前陈设可能变化。请核对预演结果。

特别伙伴、昵称和时光相册仅保存在当前客户端的本机档案下，清除客户端存储会丢失，未放入备份。AI 来信只在当次回顾内保留。

日常跨设备迁移使用 `.dshbadge`，不要直接同步正在运行的 SQLite 文件。当前没有自动云同步或加密增量备份。

## 隐藏徽章与已知边界

未获得的隐藏徽章，在 Client 快照和界面中只提供名称与通用问号图，不提供真实图案或解锁条件。仓库和原始物料公开，因此这是产品展示隔离，不是对源代码阅读者的密码学保密。

六枚隐藏设计中，四枚可从已验证行为自动识别；另外两枚依赖尚未可靠适配的子代理完整结算或跨 Host 来源，暂不授予。复制聊天、fork 或同步徽章不能冒充这些行为。

缺少模型用量、回合闭合、工具配对或压缩证据的历史不会补造结果。年度节日日历、多用户账户隔离与未知宿主破坏性接口也不在自动保证范围内。兼容测试中的本地 SDK 检查在未提供相应发行包时会跳过，跳过不代表验证通过；实机验收需另行记录宿主版本、页面行为、偏好重载与实际导出结果。

## 来源与许可

ASCII 研究参考 [dsh-ascii-whales](https://github.com/Chael-Chael/dsh-ascii-whales)、[ascii-sharks](https://github.com/stackedlol/ascii-sharks)、[ascii-kanji-sharks](https://github.com/michikusa404/ascii-kanji-sharks)。36 件字符图和渲染逻辑为独立实现，不分发上述项目的代码、轮廓、字体、素材或运行时。

[THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) 保留来源文件、读取记录、许可文本及历史 vendored 快照的许可差异，不能将某个上游当前分支的 MIT 声明套用到所有旧快照。

鲸迹源代码采用 MIT 许可证，原创美术（包括嵌入构建产物的图像）保留权利。发行包内附源码的许可全文及美术的使用范围。[MIT 许可证](../LICENSE) · [源码与美术许可](../LICENSING.md)

<a id="companion"></a>

## 本机桌面伙伴

### 从伙伴页启动（v5.0.0）

跨应用浮窗需要 macOS 12 或以上、DeepSeek Harness 桌面版和 Apple 命令行工具。馆内陪伴无需这些工具。选「我的徽章 → 伙伴 → 本机编译并邀请」。若提示缺少工具，可通过终端运行 `xcode-select --install`，由系统完成安装后重试。邀请时可以取消，关闭设置页不会取消。在桌面上右键使用菜单，开启鼠标穿透后可以从系统菜单栏操作。

`npm run build` 将三份 Swift 源码与独立的离线页面打包成 `lib/companion-source.json`，宿主构建时嵌入源码包与页面的摘要。仅在用户点击后，宿主才调用本机工具链编译当前架构的程序，使用本地临时签名并校验。构建过程不下载远程代码，不需要管理员权限。缓存位于 `~/.dsh-whale-trail/companion/`，由 `local-<架构>-<源码摘要>.json` 指向相应的 `prepared-*` 目录。若需重建，先退出伙伴，再移除这份缓存记录及它指向的子目录。请勿移除上层数据目录。

### 手动构建（开发者可选）

需要 Node.js 24 或更高版本。从 v5.0.0 源码目录依次运行以下命令。

```sh
npm ci --legacy-peer-deps --ignore-scripts
node scripts/prepare-local-dev.mjs
node scripts/build-desktop.mjs --test
npm run install:companion
npm run typecheck
npm test
npm pack --ignore-scripts
dsh plugin --profile desktop add "file:$PWD/dsh-whale-trail-5.0.0.tgz" --ignore-scripts
```

安装依赖后，构建脚本测试窗口几何与消息格式，并编译通用二进制。安装脚本打包离线页面、校验本机临时签名，显式安装到 `~/.dsh-whale-trail/companion/<版本摘要>/` 并生成 `lib/desktop-manifest.json`。开发构建仅供本机验证，未经 Developer ID 签名和公证。修改桌宠后重新走完以上步骤，再用 Harness 安装匹配的插件包。

插件包不带原生可执行文件。仅在用户邀请时，插件验证当前用户、路径类型、文件权限和两份 SHA-256 摘要，再用受限环境和标准输入输出启动本地进程。未安装或校验失败时保留馆内体验。退出桌宠后，可以单独移除对应的版本摘要目录，保留账本和设置。

验证时先使用独立档案。覆盖邀请后立即关闭弹窗、换鱼、隐藏找回、伴侣退出、纯水景和回馆。桌面窗口不需辅助功能或屏幕录制权限。专注计时结束与 Agent 单轮回复完成是独立事件。Agent 提醒只消费实时事件，不从历史记录补发。

### 伙伴页验收

从「我的徽章 → 伙伴」进入，依次检查衣橱、小猫、日常、陪伴日记、任务信号、桌面设置和提醒。试穿不写钱包。伙伴商品和海洋商店共用账本，购买记录通过 `.dshbadge` 合并，不能当作海景陈设装备。猫名与当前穿戴保留在本机。新鱼入住按安家列表增量判断，重新勾选已安家的鱼不会重复触发。

任务信号与通知独立，默认关闭。沿用本地 port 偏好，馆内、伙伴页与 macOS 桌宠共用鲸鱼娘的像素画布。馆内点旗或船、桌面点有信号的鲸鱼娘，明确唯一目标才直达。菜单「查看任务」和已结束气泡始终打开列表。检查靠墙换边、纯水景、减少动态、会议模式、桌面隐藏、气泡遮挡及壁纸导出。用模拟事件验证端到端状态时，需覆盖并行中单个等待确认、已处理、失败、过期和恢复空闲。演示按钮只预览，不改真实任务。完成只指单轮回复完成。桌面仅接收信号类型、数量和时间。不要用真实任务或真实余额做破坏性测试。

任务接手只在已启用联动的档案中生效。宿主从实时主会话的轮次起点或步骤开始匹配结束事件，忽略取消、历史回放和子任务。使用本次运行的随机标记与会话 ID 派生临时匹配键。近 12 小时最多保留 40 条结果，不写入账本、备份或桌面进程。离开至少 5 秒后在前台获取最新快照。会议模式、免打扰、今日静音及桌宠隐藏时不弹简报。

桌面请求经标准输入输出返回固定命令。客户端在前台领取，12 秒过期，用本地会话服务核对活动状态和归档情况后调用 `uiWorkspace.openSession`。仅用户选择显示标题时读取本地列表中的标题，重新打开默认隐藏。切换档案、重启、能力缺失及状态变化时不能猜测目标。验证多会话、关闭后重开、前后台切换、快速连续完成以及错误、拦截和用量上限的差异。

## README 下载统计

[Download metrics](https://github.com/ShawnRen57/dsh-whale-trail/actions/workflows/downloads.yml) 计划每天 07:17 UTC（北京时间 15:17）运行，可在 Actions 页选择主分支手动重跑。它只使用公开下载计数，不读取插件用户数据。统计和徽章一起提交到 [download-stats 分支](https://github.com/ShawnRen57/dsh-whale-trail/tree/download-stats)，同一 UTC 日重跑只保留最后一次成功快照。

GitHub 累计公开发布的鲸迹安装包下载量。npm 从首次发布日开始逐日累计，每次刷新最近 30 天并补齐遗漏的日期。近 7 天的 npm 分版本合计与日数据不一致时，暂时隐藏版本表。若发现 GitHub 安装包消失或计数回退，先检查 Release 的附件变更。采集失败会保留上一次已发布的结果。

本地验证使用 Node.js 24 和已登录的 GitHub CLI。以下命令在临时目录中更新数据，不推送到远端。

```sh
node --test scripts/downloads/*.test.mjs
stats_dir="$(mktemp -d)"
git clone --single-branch --depth=1 --branch download-stats https://github.com/ShawnRen57/dsh-whale-trail.git "$stats_dir"
node scripts/downloads/update.mjs "$stats_dir"
git -C "$stats_dir" diff --stat
```
