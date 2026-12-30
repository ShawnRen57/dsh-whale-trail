<a id="zh"></a>

# 一起来养这片海

**简体中文** · [English](#en)　｜　[在线试玩](https://shawnren57.github.io/dsh-whale-trail/?lang=zh) · [下一片海](ROADMAP.md#zh)

想给鱼缸添一位住客？留下名字和一个你想看到的动作就够了。中文、英文都欢迎。

| 你想做什么 | 去哪里 | 可以从这里开始 |
| --- | --- | --- |
| 分享鱼缸或聊点子 | [Discussions](https://github.com/ShawnRen57/dsh-whale-trail/discussions) | 晒一张纯水景，附上 `WT4.` 开头的[布景码](README.md#scene-share)，让大家试试你的搭配。 |
| 提名海洋生物 | [新生物](https://github.com/ShawnRen57/dsh-whale-trail/issues/new?template=01-species.yml) | 先翻翻[图鉴](README.md#collection)。说说它游在哪一层，转弯时是什么样。 |
| 设计一枚印章 | [新徽章](https://github.com/ShawnRen57/dsh-whale-trail/issues/new?template=02-badge.yml) | 参考[已有徽章](README.md#badge-atlas)，描述一次值得纪念、能在本机自动识别的经历。 |
| 写一段共栖或画一片水域 | [共栖与场景](https://github.com/ShawnRen57/dsh-whale-trail/issues/new?template=03-scene.yml) | 哪些鱼或陈设同框？先发生什么，最后又怎么回到平静？ |
| 反馈故障 | [问题反馈](https://github.com/ShawnRen57/dsh-whale-trail/issues/new?template=04-bug.yml) | 说明是在线试玩还是插件，写下环境、最短复现步骤和实际结果。 |

先搜一下[已有提案和反馈](https://github.com/ShawnRen57/dsh-whale-trail/issues?q=is%3Aissue)。有相似的，可以直接补充细节。分享一段想法即可，像素原画和代码都可以后补。

**公开前请检查隐私。** 截图时遮住头像、会话标题、工作区、工资和路径，年度护照可关闭任务名。请勿上传聊天原文、密钥、原始日志、账本或 `.dshbadge` 备份。用虚构内容复现问题就好。

## 想动手改代码？

只想改网页版？[试玩页开发说明](demo/README.md)提供无需 Harness 的本地运行方法。

从 [开发说明](docs/DEVELOPMENT.md) 开始。当前准备脚本需要 Node.js 24 或更高版本，以及在默认位置安装了 DeepSeek Harness 的 macOS 设备。只改文档可以直接预览 Markdown。

```sh
npm ci --legacy-peer-deps --ignore-scripts
node scripts/prepare-local-dev.mjs
npm run typecheck
npm test
```

- 一个 PR 聚焦一件事。说明用户会看到什么变化、你做了哪些检查、还有哪些环境没测。界面改动附脱敏前后对比图会更好。
- 改动计数、金币或备份逻辑时，使用独立测试档案和模拟数据。界面改动建议看一下窄窗口、减少动态和切换会话时的效果。
- 提交前检查文件列表，排除本机 SDK、私有数据及 `lib/desktop-manifest.json`。运行时文件的构建与交付规则见[开发说明](docs/DEVELOPMENT.md)。

## 许可边界

鲸迹原创源码采用 [MIT](LICENSE)，再分发时请保留版权与许可文本。原创美术由各权利人保留权利，包括打包在代码里的图像。可以展示你在鲸迹里的鱼缸，在其他项目里复制、改编、分发或商用这些素材需先取得许可。请分享参考链接，只提交有权提供的素材并注明来源及授权范围。详见[美术许可](LICENSING.md)和[第三方声明](THIRD_PARTY_NOTICES.md)。

---

<a id="en"></a>

# Contributing to Whale Trail

[简体中文](#zh) · **English**　｜　[Try the aquarium](https://shawnren57.github.io/dsh-whale-trail/?lang=en) · [Roadmap](ROADMAP.md#en)

Have a new resident in mind? A name and one movement you would love to see are enough. Write in English or Chinese.

| I want to… | Where to go | What to include |
| --- | --- | --- |
| Show off my tank or talk through an idea | [Discussions](https://github.com/ShawnRen57/dsh-whale-trail/discussions) | Post a clean aquarium shot. Include your [scene code](README.en.md#scene-share) starting with `WT4.` so others can try the layout. |
| Suggest a species | [Species form](https://github.com/ShawnRen57/dsh-whale-trail/issues/new?template=01-species.yml) | Check the [field guide](README.en.md#collection). Where does it swim? How does it turn? |
| Design a stamp | [Badge form](https://github.com/ShawnRen57/dsh-whale-trail/issues/new?template=02-badge.yml) | Browse the [badge gallery](README.en.md#badge-atlas). Describe a moment the plugin could recognize automatically on your device. |
| Pitch an encounter or habitat | [Scene form](https://github.com/ShawnRen57/dsh-whale-trail/issues/new?template=03-scene.yml) | Which creatures or objects appear together? How does the scene begin and settle back down? |
| Report a problem | [Bug report](https://github.com/ShawnRen57/dsh-whale-trail/issues/new?template=04-bug.yml) | Mention the web demo or plugin, your setup, the shortest steps to reproduce the issue and what happened. |

[Search past proposals and reports](https://github.com/ShawnRen57/dsh-whale-trail/issues?q=is%3Aissue) and add to an existing thread if it fits. You can suggest an idea without drawing sprites or writing code.

**Keep public posts safe to share.** Hide avatars, chat titles, workspace names, pay details and file paths. You can turn off task names in the annual passport. Keep conversations, credentials, raw logs, ledgers and `.dshbadge` backups private. Use made-up data in examples.

## Working on code

To work on the [browser demo](demo/README.md), you only need Node.js and the repository dependencies.

See the [development notes in Chinese](docs/DEVELOPMENT.md). The setup script currently expects Node.js 24 or newer and DeepSeek Harness installed at its default macOS location. For documentation changes, a Markdown preview is enough.

```sh
npm ci --legacy-peer-deps --ignore-scripts
node scripts/prepare-local-dev.mjs
npm run typecheck
npm test
```

- Keep each pull request focused. Explain what changes for users, what you checked and what remains untested. Redacted before-and-after screenshots help with UI reviews.
- Use an isolated test profile and synthetic data for changes to counters, coins or backups. For UI changes, check narrow windows, reduced motion and switching between chats.
- Review the files before submitting. Keep the local SDK, private data and `lib/desktop-manifest.json` out of the PR. See the [build notes](docs/DEVELOPMENT.md) for the portable runtime.

## Code and artwork

Whale Trail's original source code uses the [MIT license](LICENSE). Retain the copyright notice and license text when redistributing it. The creators reserve rights to the original artwork, including images embedded in code. You can show off your tank in Whale Trail. Get permission before copying, adapting, distributing or commercially using the art in other projects. Link to references and submit only material you can share, with its source and permissions. See [artwork terms](LICENSING.md) and [third-party notices](THIRD_PARTY_NOTICES.md).
