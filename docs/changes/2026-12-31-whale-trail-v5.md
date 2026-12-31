# Whale Trail · 鲸迹 v5.0.0 ｜ 和你一起长大的海

昨天写到一半的方案，今天接着改。你又回到同一段对话时，水底长出了第一枝珊瑚。

**从「我的徽章 → 水族馆 → 生长记」开始。** 拖到起点，再一步步往前看，哪天有了协作鱼群，哪天来了第一头远洋鲸？勾选「夜间只看生长」可以暂时隐去其他生物和陈设，离开页面就会恢复。[在线试玩](https://shawnren57.github.io/dsh-whale-trail/?lang=zh&growth=new)使用示例数据。

![生长记夜间预览，示例数据](https://raw.githubusercontent.com/ShawnRen57/dsh-whale-trail/v5.0.0/docs/images/v50-reef-zh.png)

## 这片海怎样生长

生长记沿用本地航海记录，按档案时区计算。以正常完成、由用户发起的主会话轮次为依据。当天的多次外观变化合并到同一页，最多 30 页，跨年延续。各项独立生长，无需签到、消费或手动领取。

| 景色 | 计数方式 | 五个生长节点 |
| --- | --- | --- |
| 续篇珊瑚 | 单段对话中有用户输入的自然日数，取最高值 | 2、4、8、20、60 |
| 协作鱼群 | 这一轮内至少两个不同的子 Agent 各自成功开始并完成一轮，按主轮完成日去重 | 1、3、7、15、30 |
| 远洋鲸 | 一轮至少 30 分钟，且至少一次成功调用工具，按完成日去重 | 1、3、7、15、30 |
| 夜光潮 | 在 22 时至次日 5 时前有输入的自然日数。保持平常的作息就好 | 3、6、12、24、48 |
| 工具花园 | 单一工具成功工作的天数，取最高值。第一款扎根的工具决定形态 | 2、5、12、30、90 |
| 归航鲸 | 至少空出七个完整的自然日，回来发起并完成对话，按回访日计一次 | 1、2、4、8、16 |

时间线以完成记录为准，保留今天的鱼和布景，只回放自然生长。想看旧布景，打开「时光相册」。开启自动留影后，成长也能留在本机相册。旧照片继续可看。

## 还有几处变化

- 在收藏册选最多三位特别伙伴。3、7、30 个对话日后，尾边的星光与点击水面时的回应会变化。
- 这次安装包也收录之前主分支的访客入场券、任务接手、Mac 桌宠本机编译，以及鲸鱼娘和小猫的完整姿势动画。
- 沿用原有档案和备份格式。恢复后按可用记录重算，旧数据缺少证据时不猜测。生长不占展示名额，不产生金币，不影响成就和已购商品。
- 生长计算不读取对话正文，不额外调用模型。入场券和布景码不含个人成长、伙伴昵称或工作记录。在本机可关闭生长显示。会议模式会隐去生长效果和时间线。

## 安装

[查看安装与升级说明](https://github.com/ShawnRen57/dsh-whale-trail/tree/v5.0.0#install)。先导出一份备份，完全退出桌面应用，再选一种渠道升级。社区目录需要各自的合并和更新周期。

```sh
dsh plugin --profile desktop add "github:ShawnRen57/dsh-whale-trail#install/v5.0.0" --ignore-scripts
```

## English

**My Badges → Aquarium → Reef journal** replays six kinds of growth from completed local activity. Return to a conversation another day to grow coral. Successful subagents bring a shoal. Long turns using tools, night work, familiar tools and returning after a break leave their own traces. Play with the [sample reef](https://shawnren57.github.io/dsh-whale-trail/?lang=en&growth=new) or see the [installation guide](https://github.com/ShawnRen57/dsh-whale-trail/blob/v5.0.0/README.en.md#install).
