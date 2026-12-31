# Whale Trail · 和你一起长大的海

[晴潮浅湾](https://shawnren57.github.io/dsh-whale-trail/?lang=zh) · [月下水母林](https://shawnren57.github.io/dsh-whale-trail/?reef=moon&time=night&look=mbti-infp&lang=zh) · [English](#en)

**v5.0.0 生长示例**　点「生长」，在 [初见](https://shawnren57.github.io/dsh-whale-trail/?lang=zh&growth=new)、[扎根](https://shawnren57.github.io/dsh-whale-trail/?lang=zh&growth=rooted) 和 [繁盛](https://shawnren57.github.io/dsh-whale-trail/?lang=zh&growth=bloom) 之间切换。试着先暂停游动，再看珊瑚从哪里长出来，鱼群又在哪里相遇。网页使用三幅合成样例。安装鲸迹后，这些变化会由你与 Agent 的协作记录触发。[安装与升级](../README.md#install)

[来朋友的水族馆喂鱼](https://shawnren57.github.io/dsh-whale-trail/?lang=zh#sea=1.121q65t.AgEtBLAOAAE4OVALCCgwMVISEDoKEQABAgMEBQcrKAICggCuA44D_AUAAxgDJwUUAwUCAwMBAA)。访客页能还原插件分享的生物、摆位、装扮和天气。来访时不叠加生长示例。临时试穿或调整光照后，点「还原」即可回到原景。打开「在 Harness 里养一座自己的水族馆」可复制对方原始的 WT4 布景码。详见[分享与兼容说明](../docs/visit.md)。

这是一座独立运行的像素水族馆。它复用插件的鱼群运动、像素原画、人物和猫咪动画。打开网页即可喂鱼、换景、切换光照、给鲸鱼娘试穿衣服或保存一张照片。网页版不读取 Harness 数据，不计算个人年度人格，也不会改变插件里的收藏。

## 本地运行

使用 Node.js 24 或更高版本和 npm。在新克隆的仓库根目录执行以下命令，无需准备宿主 SDK。已有开发环境可以直接从第二行开始。

```sh
npm ci --legacy-peer-deps --ignore-scripts
npx tsc --noEmit -p demo/tsconfig.json
node demo/build.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory demo/dist
```

打开 [本地水族馆](http://127.0.0.1:8080/)。改动后重新构建并刷新页面。也可以用其他静态文件服务器提供 `demo/dist`。

- [scenes.ts](scenes.ts) 定义四个水景的生物和陈设。修改前请先核对图鉴 ID。
- [growth.ts](growth.ts) 定义各阶段的示例外观，复用插件生长绘制层。示例链接的 `growth` 参数可设为 `new`、`rooted` 或 `bloom`，默认选择繁盛。来访链接只使用原布景。
- [tank.ts](tank.ts) 负责画面、光照、喂鱼、伙伴运动和拍照。隐藏标签页、打开对话框时暂停绘制。
- [main.ts](main.ts) 处理操作、语言与分享。示例链接用查询参数记录场景、光线、服装、生长阶段和语言，访客链接用 `#sea=` 片段记录布景。想定格鱼群的位置，请使用「保存图片」。
- [build.mjs](build.mjs) 生成独立的静态文件。安装弹窗使用仓库根目录 `package.json` 的版本号。构建会检查产物不含宿主入口或个人成长计算逻辑。[atlas.ts](atlas.ts) 按来访布景选择完整或精简图集，四个示例共用精简版。

## 发布前检查

在桌面和手机上各走一遍喂鱼、暂停后切换三个生长阶段、切换四种场景与光照、试穿年度人格装扮、复制链接后重新打开、下载 PNG 和复制安装命令。开启系统「减少动态」后刷新，确认初始时暂停。给访客网址的查询部分添加 `growth=bloom`，确认不出现生长按钮且布景码不变。检查网络面板，水族馆素材都应来自站点自身。

维护者从独立工作目录检出 `gh-pages`，将最新 `demo/dist/` 的**内容**同步到该分支根目录，保留 `.nojekyll`、字体与许可，核对差异后提交并正常推送。GitHub Pages 使用该分支的根目录。检查部署状态并在公开网址复测。源码保留在主分支。

<a id="en"></a>

## English

[Play the demo](https://shawnren57.github.io/dsh-whale-trail/?lang=en). Tap **Grow** to compare the [first visit](https://shawnren57.github.io/dsh-whale-trail/?lang=en&growth=new), [first roots](https://shawnren57.github.io/dsh-whale-trail/?lang=en&growth=rooted) and [full bloom](https://shawnren57.github.io/dsh-whale-trail/?lang=en&growth=bloom). Pause the fish first to compare the same moment. The browser uses three synthetic looks and the plugin’s fish simulation, companion animations and artwork across four sample scenes. It never opens your local Harness records. The annual types are outfits to try on. [Install the plugin](../README.en.md#install) to grow a reef from your own activity and generate a personal recap.

With Node.js 24 or later, run the commands above in a fresh checkout. No Harness installation or SDK is needed. Rebuild after edits and serve `demo/dist/` over HTTP. A demo link stores the scene, light, outfit, growth stage and language. A PNG captures the fish positions at the instant you open Share.

[Open a shared aquarium](https://shawnren57.github.io/dsh-whale-trail/?lang=en#sea=1.121q65t.AgEtBLAOAAE4OVALCCgwMVISEDoKEQABAgMEBQcrKAICggCuA44D_AUAAxgDJwUUAwUCAwMBAA). Shared visits read a snapshot in the URL fragment, choose the required art sheets, and offer the original WT4 scene code compatible with earlier releases. They never display sample growth, even if a growth parameter is present.

Test both narrow and wide screens, reduced motion, language switching, feeding, all scenes, outfit selection, a shared link after reload, image export and the copyable install command. Maintainers publish the contents of `demo/dist/` from the root of the separate `gh-pages` branch, including the dotfile and licenses. Check the live deployment afterwards.

[Code and art terms](../LICENSING.md) · [Fusion Pixel Font](fonts/OFL.txt) · [Additional font credits](fonts/LICENSES)
