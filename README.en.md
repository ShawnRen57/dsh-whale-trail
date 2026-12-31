<div align="center">

[简体中文](README.md) · **English**

<img src="docs/images/whale-trail-logo.png" width="96" height="96" alt="The Whale Trail logo, a blue whale leaping through a turquoise ring with a trail of gold stars">

# Whale Trail · 鲸迹

**Grow a pixel aquarium in DeepSeek Harness, one conversation at a time.**

[![Community plugin for DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-community%20plugin-215C76?style=flat-square)](https://awesome-dsh-plugin.com/zh/p/ShawnRen57/dsh-whale-trail/) [![Latest npm version](https://img.shields.io/npm/v/dsh-whale-trail?style=flat-square&label=npm&labelColor=CB3837&color=9B2423)](https://www.npmjs.com/package/dsh-whale-trail) [![MIT license for source code](https://img.shields.io/badge/license-MIT-2563eb?style=flat-square)](LICENSING.md "MIT for original code. Rights to original artwork are reserved.") [![GitHub stars](https://img.shields.io/github/stars/ShawnRen57/dsh-whale-trail?style=flat-square&label=stars&color=b7791f)](https://github.com/ShawnRen57/dsh-whale-trail/stargazers) [![README counter views](https://hits.sh/github.com/ShawnRen57/dsh-whale-trail.svg?view=total&style=flat-square&label=views&color=4f46e5)](https://hits.sh/github.com/ShawnRen57/dsh-whale-trail/ "Total loads of the README counter since it was enabled")

[![Total downloads](https://raw.githubusercontent.com/ShawnRen57/dsh-whale-trail/download-stats/total.svg)](https://github.com/ShawnRen57/dsh-whale-trail/tree/download-stats "GitHub release packages plus all npm downloads. View daily history and version breakdown.") [![GitHub package downloads](https://raw.githubusercontent.com/ShawnRen57/dsh-whale-trail/download-stats/github.svg)](https://github.com/ShawnRen57/dsh-whale-trail/tree/download-stats "All published Whale Trail .tgz assets, excluding checksum files and images") [![npm downloads in the last 30 days](https://raw.githubusercontent.com/ShawnRen57/dsh-whale-trail/download-stats/npm-30d.svg)](https://github.com/ShawnRen57/dsh-whale-trail/tree/download-stats "Last 30 available UTC days on npm, already included in total downloads")

[![107 badge designs](https://img.shields.io/badge/badges-107-285D8D?style=flat-square)](#badge-atlas) [![160 aquatic species](https://img.shields.io/badge/species-160-18756C?style=flat-square)](#collection) [![71 aquarium items](https://img.shields.io/badge/shop%20items-71-8D5A23?style=flat-square)](#shop) [![16 annual types](https://img.shields.io/badge/annual%20types-16-68569A?style=flat-square)](#year-at-sea)

**[Try it in your browser](https://shawnren57.github.io/dsh-whale-trail/?lang=en)** · **[Install](#install)** · [Plugin market](#market) · [Year in review](#year-at-sea) · [Show your tank](https://github.com/ShawnRen57/dsh-whale-trail/discussions/categories/show-and-tell)

</div>

[![Whale Trail in motion. Watch the fish swim across a pixel reef, or click to try the aquarium in your browser.](https://raw.githubusercontent.com/ShawnRen57/dsh-whale-trail/main/docs/images/whale-trail-demo.gif)](https://shawnren57.github.io/dsh-whale-trail/?lang=en)

Your first exchange with an agent unlocks a blue whale calf and a clownfish. Let them swim across the new chat screen, then tap the water to draw the fish closer. The aquarium slips away as soon as the conversation starts.

**New in v5.0.0 · A living reef** · [Start with a bare seabed](https://shawnren57.github.io/dsh-whale-trail/?lang=en&growth=new), then click **Grow** to watch the coral take root. In Harness, the story comes from your own work. Pick up yesterday’s thread and a coral sprouts. Two subagents finish their part in the same turn and a shoal swims in. [Replay the changes](#living-reef).

**Come see my ocean** · [Visit a shared reef](https://shawnren57.github.io/dsh-whale-trail/?lang=en#sea=1.121q65t.AgEtBLAOAAE4OVALCCgwMVISEDoKEQABAgMEBQcrKAICggCuA44D_AUAAxgDJwUUAwUCAwMBAA). Feed the fish, wave to the keeper and take a favorite arrangement home. No sign-in or installation needed. [Invite a friend](#scene-share).

**While you work** · [Let the keeper watch your agents](#companion). Come back to pending approvals and finished replies. [Name a favorite fish](#sea-friends), compare your first tank with today in the [time album](#time-album), and [read a letter about your year](#year-at-sea).

**Stats and the annual review run locally by default.** Optional AI poetry requires your confirmation and may incur charges. [Visit the jellyfish grove at night](https://shawnren57.github.io/dsh-whale-trail/?reef=moon&time=night&look=mbti-infp&lang=en), try on a new outfit and save a picture. The browser opens sample reefs and shared tanks without Harness. The screenshots use sample data and show the Chinese interface. The instructions below use the English controls.

[Reef journal](#living-reef) · [Quick start](#badges) · [Field guide](#collection) · [Aquarium](#aquarium) · [Companions](#companion) · [Annual passport](#year-at-sea) · [Badge gallery](#badge-atlas) · [Backups](#transfer) · [Roadmap](ROADMAP.md#en)

<a id="install"></a>

## Install or update

**[v5.0.0](https://github.com/ShawnRen57/dsh-whale-trail/releases/tag/v5.0.0)** includes the living reef, visitor passes, task handoff and local Mac companion setup. Your existing tank and WT4 scene codes still work.

Whale Trail is a community plugin for the **DeepSeek Harness desktop app**. Choose one method below. If you already have a tank, [export a backup](#transfer) before updating.

### Install from npm

Open the desktop app once to initialize your profile. **Quit Harness completely**, then run this command to install or upgrade to **v5.0.0**.

```sh
dsh plugin --profile desktop add dsh-whale-trail@5.0.0 --ignore-scripts
```

The Harness CLI downloads [dsh-whale-trail from npm](https://www.npmjs.com/package/dsh-whale-trail) and registers it with the desktop profile. You can run the command from any directory.

For future updates, use `dsh-whale-trail@latest`. For the first 24 hours after a release, the [pnpm release age policy](https://pnpm.io/settings/dependency-resolution#minimumreleaseage) in some Harness versions may select an older version. To get v5.0.0 immediately, use the command above or [install from GitHub](#pinned-install).

<details>
<summary>macOS cannot find the dsh command</summary>

If you installed Harness in the default location, use the bundled CLI directly.

```sh
'/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh' plugin --profile desktop add dsh-whale-trail@5.0.0 --ignore-scripts
```

</details>

<a id="market"></a>

### Install from a plugin market

In Harness, open **Plugins → Discover → Index sources**. Add the Whale Trail index alongside your existing sources.

```text
https://raw.githubusercontent.com/ShawnRen57/dsh-whale-trail/market/index.json
```

Select that source, search for `dsh-whale-trail` or `鲸迹`, and click **Install**. If you use [dsh-market](https://github.com/dsh-market/dsh-market), search for the package name directly there. Community catalogs can lag behind npm. Check the npm badge above for the latest version.

<a id="pinned-install"></a>

<details>
<summary>Pin a version, verify a release, or install directly from GitHub</summary>

These examples use [v5.0.0](https://github.com/ShawnRen57/dsh-whale-trail/releases/tag/v5.0.0). Initialize the desktop app, quit it completely, then pick one option.

**Pin v5.0.0 on npm**

```sh
dsh plugin --profile desktop add dsh-whale-trail@5.0.0 --ignore-scripts
```

**Install a GitHub release archive**

Download [dsh-whale-trail-5.0.0.tgz](https://github.com/ShawnRen57/dsh-whale-trail/releases/download/v5.0.0/dsh-whale-trail-5.0.0.tgz) to your Downloads folder. Leave the archive intact. To verify the download on macOS, save [SHA256SUMS-v5.0.0.txt](https://github.com/ShawnRen57/dsh-whale-trail/releases/download/v5.0.0/SHA256SUMS-v5.0.0.txt) in the same folder, run the commands below, and check for `OK`.

```sh
cd "$HOME/Downloads"
shasum -a 256 -c SHA256SUMS-v5.0.0.txt
```

Install from the local file.

```sh
dsh plugin --profile desktop add "file:$HOME/Downloads/dsh-whale-trail-5.0.0.tgz" --ignore-scripts
```

**Use the prebuilt GitHub snapshot**

```sh
dsh plugin --profile desktop add "github:ShawnRen57/dsh-whale-trail#install/v5.0.0" --ignore-scripts
```

[Latest GitHub release](https://github.com/ShawnRen57/dsh-whale-trail/releases/latest) · [Changelog](CHANGELOG.md) · [Build from source](docs/DEVELOPMENT.md)

</details>

### Find Whale Trail in Harness

1. Reopen Harness and check that <img src="icon.png" alt="Blue whale and star" width="22" height="22" align="absmiddle"> **Whale Trail** is enabled under **Plugins → Installed**.
2. Click your avatar in the bottom-left corner and choose **My Badges** (我的徽章). On first install, Whale Trail checks the Harness history available on this device. Past activity can unlock badges right away.

<img src="docs/images/badges-entry.png" width="248" alt="Chinese account menu with My Badges shown as the second item, below Settings">

<a id="badges"></a>

## Your first tank

| First Dive · 1 active day | First Hello · 1 round | Swimming Together · 3 days in a row |
| :---: | :---: | :---: |
| <img src="assets/web/days.1.webp" width="136" alt="First Dive badge with the one-day stamp"> | <img src="assets/web/dialogues.1.webp" width="136" alt="First Hello badge with the one-round stamp"> | <img src="assets/web/streak.3.webp" width="136" alt="Swimming Together badge with a three-day streak"> |

1. **Finish one round.** Send a message and let the agent finish a visible reply. Each completed exchange counts automatically. Keep using the same chat for as many rounds as you like. There’s nothing to confirm or archive.
2. **Move the first fish in.** One active day and one complete round unlock all eight creatures in *First Shallows*. Preview your first reef in **My Badges** and choose **Start my tank**. Even before your first chat, try **Preview an encounter** to watch the clownfish return home. The preview costs no coins and adds no journal entry.
3. **Start a new chat.** Click the water to attract nearby fish. Type a few letters to see bubbles rise from the cursor. To see the whole collection, choose **Aquarium → Full collection preview**. The preview stays inside the dialog and leaves your tank and earnings untouched.

[![New chat with a whale, turtles, a coral reef, the keeper and her kitten](docs/images/v40-market-chat.jpg)](docs/images/v40-market-chat.jpg)

<a id="collection"></a>

## Meet all 160 species

Open **Voyage → Field guide** to browse 20 chapters of eight creatures each. Reach both milestones to unlock a chapter. Search in English or Chinese, then select a portrait for a field note.

| Chapter | Active days | Rounds | Look for |
| --- | ---: | ---: | --- |
| First Shallows | 1 | 1 | Clownfish, citron coral goby |
| Moonlit Passage | 14 | 50 | Dolphin, moon jelly |
| Open Ocean | 180 | 1,000 | Blue whale, whale shark, oarfish |
| Home Beneath the Stars | 365 | 1,000 | Silver bait-ball storm, galaxy koi halfmoon betta |

[![All 160 pixel creatures in chapter order](docs/images/voyage-marine-160.webp)](docs/images/voyage-marine-160.webp)

<a id="return-routes"></a>

### The conversations you came back to

Revisit an old problem, wait for several subagents to finish, or return after a week away. These moments can unlock one of eight stories under **Voyage → Return routes**. Replay them whenever you like. At 210, 240, 270, 300, 330, 365, 500 and 730 active days, new backdrops, outfits or rare forms appear along the route.

| Return routes and open-ocean milestones | 12 rare forms |
| :---: | :---: |
| [![Replay a route and see the day you first reached each milestone](docs/images/v40-routes.png)](docs/images/v40-routes.png) | [![A starry whale calf, a manta ray among the stars, an aurora beluga and nine other rare forms](docs/images/v40-forms.png)](docs/images/v40-forms.png) |

<a id="sea-friends"></a>

### Give a favorite fish a name

Open an unlocked creature in **Voyage → Field guide** and select **Befriend**. Choose up to three friends and find them later by nickname.

Each friend remembers when you met, how many days you’ve spent together and the complete rounds since then. Its little tide pool changes after 3, 7 and 30 days with conversations.

[![A sea friend’s first day, time together and complete rounds](docs/images/v41-friends.webp)](docs/images/v41-friends.webp)

<a id="living-reef"></a>

## What grew while you were working?

Open **My Badges → Aquarium → Reef journal**. Move the slider back to the beginning, then step through the dates. The fish and decorations stay where you put them, so you can see exactly what grew. Choose **Night preview · growth only** for an unobstructed view. Leaving the journal restores the tank.

[![Reef journal in night preview, with sample data](docs/images/v50-reef-en.png)](docs/images/v50-reef-en.png)

| When you… | Look for… |
| --- | --- |
| Continue the same conversation on another day | Coral that branches as the conversation spans more days |
| Have at least two distinct subagents each complete a turn within the same parent turn | A shoal that moves in formation |
| Finish a turn lasting at least 30 minutes with a successful tool call | A whale crossing the open water |
| Happen to start turns at night on several days | A soft glow after dark |
| Use the same tool successfully on different days | A garden shaped by the first tool to take root |
| Return to finish a turn after seven full days away | A whale swimming in to greet you |

Growth uses existing local activity records. It costs no coins, doesn't track your token spend and never withers when you step away. Switch **Show growth** off to hide the effects on this device. Visitor passes omit growth, work history and nicknames. Photos you choose to share can show the scenery.

Your three favorite fish can also carry a glimmer by their tails. Tap nearby when they are on display. Their responses change after 3, 7 and 30 days of conversations together.

<a id="aquarium"></a>
<a id="shop"></a>

## Give a clownfish a home

Open **Aquarium → My tank** and choose **Settle all**. Then pick the residents you want to see. Changes take effect immediately. **Settled fish earn coins even when hidden.** You can display up to 160 species at once.

The eight species from First Shallows earn a combined eight coins per hour once settled. Each additional group adds coins at a slower rate. Whale Trail credits offline earnings automatically when you return. Set a savings goal in the shop to see how long it will take to afford a favorite item at your current rate.

<a id="encounters"></a>

For your first purchase, save **260 coins** for the **Anemone garden** in the **Ocean shop**. Place it in the same tank as a clownfish. Watch the fish duck between the tentacles, then peek out again. Once you see it happen, replay *Home in the tentacles* in the **Field journal** and give your clownfish the *Reef in bloom* look under **Voyage → Rare forms**. Changing a fish’s appearance leaves its earnings intact.

[![A clownfish finds its anemone in a Field journal replay](docs/images/v31-replay.jpg)](docs/images/v31-replay.jpg)

<a id="seasons"></a>
<a id="scene-studio"></a>

### Build five different scenes

Under **Aquarium → Scenes → Scene studio**, start with a template. Drag a lighthouse into the distance or move the coral up front. Use the keyboard for fine adjustments, scale and flip decorations, snap them into place, or undo and redo a change. Each of the five presets saves its own fish, décor, layout, lighting and weather.

[![Arrange the foreground and background in Scene studio](docs/images/v40-studio.png)](docs/images/v40-studio.png)

Light follows your device clock by default. Leave the moon jellies in a pool of moonlight, or wait for an aurora. **Aquarium → Field journal** keeps track of 19 encounters between species and their surroundings, one voyage memory, rare sights and holiday visits.

<a id="time-album"></a>

### Remember your first reef?

Choose a past photo in **Aquarium → Time album** and slide the divider to compare it with today’s tank. The album saves your first reef, new encounters and milestones separately. Love the light right now? Click **Save today**. Each picture is redrawn from the recorded fish, scenery and light. Your desktop stays out of the picture. At 36 photos, older everyday shots are replaced first.

[![Comparing a past reef with today’s tank](docs/images/v41-album.webp)](docs/images/v41-album.webp)

<a id="star-tide"></a>

<details>
<summary>Which of the 71 shop items are seasonal?</summary>

The shop offers 48 regular items, 18 holiday items and five year-specific souvenirs. You can preview pieces before buying and keep them when you put them away. Holiday purchases require coins and the matching badge for that year. In 2027, *Lion Dance Afloat* unlocks the Coral lion dancer for Lunar New Year. *Tidal Post Office* unlocks the Porcelain seahorse duet for Valentine’s Day.

![Nine holiday decorations and three annual souvenirs in the 2027 Ocean shop](docs/images/ocean-shop-2027.webp)

[See both holiday calendars](docs/calendar-sources.md)

</details>

<a id="scene-share"></a>

### Come see my ocean

[![Open this visitor pass to feed the fish](docs/images/v42-pass-en.webp)](https://shawnren57.github.io/dsh-whale-trail/?lang=en#sea=1.121q65t.AgEtBLAOAAE4OVALCCgwMVISEDoKEQABAgMEBQcrKAICggCuA44D_AUAAxgDJwUUAwUCAwMBAA)

**Send a pass.** Open **Aquarium → Share**. Choose whether to include the keeper and kitten. Check the visitor view and copy the link or save a QR invitation. You can also invite friends to an unsaved arrangement in Scene studio.

**Take a favorite reef home.** Guests can feed the fish, greet the keeper, try outfits and change the light. Reset restores the original visit. Choose **Start my own tank in Harness** to copy the scene code.

**The link is a snapshot.** It preserves visible species, layout, light, weather and optional looks. Fish swim afresh on each visit. Later edits to your tank stay local. Links are made on your device without accounts, nicknames, conversations, pay or work records. Anyone with a link can forward it. It cannot be revoked. [What travels with a pass](docs/visit.md).

- **Share a view.** Choose **View aquarium** at the top left of a new chat. Save a high-resolution wallpaper or record 12 seconds of the tank. The recording captures only the aquarium. Keep the window visible and press Esc to cancel. If recording is unavailable or reduced motion is on, save a still image.
- **Import a layout.** Go to **Aquarium → Scenes → Share or import** and paste the `WT4.` code or the visitor link. Review the differences and preview the scene before applying it. Your tank uses only fish and items you own. Importing costs no coins and transfers no items. Fish settle automatically the first time they go on display.

<a id="companion"></a>

## A keeper and a kitten for company

New profiles start with just the water. Choose **My Badges → Companions → Gallery** to bring the whale keeper and her kitten to the glass. Click the keeper to say hello, or tap the water and she’ll run over. Name the kitten and choose its coat under **Kitten**. Under **Routines**, try brushing the kitten or drawing together.

[![The keeper and kitten at play](docs/images/v33-daily.gif)](docs/images/v33-daily.gif)

### See when your agent needs you

In **Companions → Agent signals**, enable **Show Agent activity on the keeper**. Try any of the six demos without starting a real task.

![The keeper at rest, working, juggling sessions, waiting for approval, celebrating success and reporting a failure](docs/images/v40-signals.gif)

- **Boats appear as work starts.** The number on the sail shows how many sessions are running. The keeper leads up to three boats. A yellow flag asks for your attention. A green check marks success and an orange exclamation mark signals a failure. The boats leave when the work is done.
- Signals are off by default and updates preserve your setting. Desktop reminders for breaks, the end of a shift and agent activity are separate.

#### Pick up where you left off

**Two approvals waiting, one task still running.** Click a flag or boat to open a single clear match. If several conversations need attention, pick one from a waiting-first list. Only Harness can approve an action.

**See what changed.** After at least five seconds away, a brief shows new results and pending approvals. Review just that interval or open **Companions → Agent signals → Review tasks** for recent turns. Failures, blocks and token limits have separate labels. A completed reply means one turn has ended.

<p align="center"><img src="docs/images/v43-tasks-en.png" width="448" alt="Two conversations awaiting approval, one running and recent turn results"></p>

Titles start hidden every time. The last 40 results live in memory for up to 12 hours. Turning off signals or quitting clears them. For unavailable matches, check the Harness sidebar.

**Keep them on your desktop.** On macOS 12 or newer with Apple Command Line Tools, choose **Companions → Build & invite**. The helper builds and signs locally once. Cancel at any time or reuse it next time. Right-click the keeper or use the menu bar to review tasks. Nearby results share one notification. The aquarium works without the helper. [Setup details](docs/DEVELOPMENT.md#companion).

![Six examples of the keeper and kitten reading, playing, running, resting and signalling](docs/images/v43-companions.gif)

<details>
<summary>See the keeper track three sessions at once</summary>

[![The keeper at the bottom right with three boats while a whale and turtle swim past](docs/images/v40-aquarium.png)](docs/images/v40-aquarium.png)

</details>

<details>
<summary>Try on all 31 outfits</summary>

Browse 14 everyday looks, the *Wayfinder* outfit earned at 270 active days and 16 annual type outfits. *Coffee break*, *Sakura yukata* and *Coral surf* cost coins alone. If you enable weather-based outfits, the keeper chooses what to wear as conditions change.

![Trying on an annual type outfit in the Wardrobe](docs/images/v40-wardrobe.webp)

</details>

<a id="year-at-sea"></a>
<a id="preview-v4"></a>

## Your year with an agent

How often did one exchange do the trick? How often did you come back another day to keep working on the same idea? Open **My Badges → My year at sea**, select a year and use the arrow keys to explore eight chapters. Or jump straight to **Poster**.

| **Deep dive · How far did you take a question?** | **Letter · Which words capture your year?** |
| :---: | :---: |
| [![Conversation depth and tool use over time](docs/images/v41-deep.webp)](docs/images/v41-deep.webp) | [![Your keywords, a four-line poem and a wish for next year](docs/images/v41-letter.webp)](docs/images/v41-letter.webp) |

**Deep dive** groups chats by length (1, 2–4 or 5+ rounds), counts threads you revisited on another day and shows how often a round combined edits with execution or involved delegation. With enough history, compare how many rounds included a successful tool call at the start and end of your year. This reflects your habits. It cannot measure productivity.

**Letter** gives you a four-line poem and a wish for next year, written on your device. Tap each keyword to see which activity earned it.

> **Want another take?** Choose **Ask AI to write** to preview the Harness default model and the statistics. Only **Send counts & write** sends the displayed summary and a writing prompt. Charges may apply. Chats, task titles, profile names and token totals are excluded. If the request fails, your original stays available. The AI version lasts only for this review. Switch back to the local version at any time.

| Guess your busiest hour | Find your three biggest tasks by token use |
| :---: | :---: |
| [![Rhythm shows monthly activity and peak conversation times](docs/images/v40-tides.webp)](docs/images/v40-tides.webp) | [![Tools shows recorded tokens, estimated cost and the three tasks that used the most tokens](docs/images/v40-spend.webp)](docs/images/v40-spend.webp) |
| **Who spent the most time with you?** | **Which keeper matches your style?** |
| [![Discoveries shows unlocked items and first encounters](docs/images/v40-catch.webp)](docs/images/v40-catch.webp) | [![Your annual type, four traits and a suggestion for your next project](docs/images/v40-persona.webp)](docs/images/v40-persona.webp) |

**Departure** and **Rhythm** take you back to your first day of the year and the chat you revisited on the most days. **Tools** groups successful tool calls, adds up recorded tokens, estimates the cost in Chinese yuan and ranks your top three tasks. Each parent task includes its subagents’ usage. A reference price and assumptions about missing usage details can make this estimate differ from your bill. [How the estimates work](docs/changes/2026-12-17-whale-trail-v4.md) · [How depth and letters work (Chinese)](docs/changes/2026-12-30-whale-trail-v4.1.md)

**Discoveries** counts all the species and decorations you’ve unlocked. Where dates are available, it also shows what you found that year. Time together starts counting when you enable foreground tracking. You can turn it off here.

**Type** uses conversation depth, tool preferences and the times you work to match you with one of 16 keepers. This MBTI-inspired portrait is just for fun. It says nothing about your job performance.

- Complete **three verifiable rounds** in a year, then open that year’s review to earn the matching badge automatically. With fewer records, you’ll meet the *First Voyager*.
- Try the outfit on for free in **Wardrobe**. Buying it requires the matching badge and **5,200 coins**. You keep the badge. Browsing the other types won’t award them.

### Take home a voyage passport

On **Share**, pick a pixel illustration or let your own fish swim across the cover. Show your annual keeper or today’s outfit, then add all your earned badges. Select **Save PNG** for a 1,440-pixel-wide poster, or **12 s video** for a short clip on supported devices.

| Choose what goes on the passport | Open the full example |
| :---: | :---: |
| [![Passport settings and letter preview](docs/images/v41-share.webp)](docs/images/v41-share.webp) | [<img src="docs/images/v41-poster.webp" width="164" alt="A sample annual passport with the keeper, usage totals and every badge earned">](docs/images/v41-poster.webp) |

> **Task names are private by default.** Posters and clips use numbers. To include real titles, select **Show task names** and check each one. You’ll need to opt in again when you reopen the review or change years. Turn off **Usage & cost** to remove costs and the task ranking together. You can hide badges and the letter separately. Exporting never publishes your file.

## Focus, screen sharing and troubleshooting

- **Want a quieter screen?** Turn off the new chat background at the top of **Aquarium**, or try 30 FPS, low power or reduced motion. Settled fish still earn coins.
- **Counting down to the end of a shift?** Enter your hours and workdays under **Display**. You can switch the submarine display off separately. Entering an annual salary is optional and enables estimates of what you’ve earned today and this year. Your schedule and salary stay on this device.
- **About to share your screen?** Click the eye on the display or at the top right of My Badges to enter meeting mode. This hides Whale Trail stats, pay and agent signals temporarily. Check other apps and Harness conversations separately.
- **Can’t see the tank?** Start a new chat and check **Show aquarium in new conversations**. Click the version at the bottom of My Badges and expand **Compatibility check**. If Whale Trail cannot recognize the host layout, it leaves the native message composer in place.

<a id="transfer"></a>

### Move to a new computer with one file

1. Update both devices to v4.0.0 or later. On the old device, choose **Export backup** at the bottom of My Badges and transfer the resulting **`.dshbadge`** file. Its contents are plain text with an integrity check. Keep it private.
2. On the new device, use the same profile and time zone. Choose **Import backup**, review the differences and confirm the merge. Whale Trail combines verifiable records and recalculates earnings and purchases in chronological order. The balance can change. Existing local scenes take precedence.
3. **Display → Local backups** lets you preview the seven most recent daily copies. Whale Trail also saves an extra copy before a merge. Importing an older backup won’t undo later purchases.

Time album and sea friend records live in browser storage on this device, separately for each profile. The `.dshbadge` backup excludes them. Clearing local storage removes these records.

Your field journal, type badges and purchased outfits travel with the backup. Device preferences stay behind, including your kitten’s name, current outfit, graphics settings, meeting mode, sharing choices, time together and selected rare forms.

The progress ledger excludes prompts, reply text, conversation titles and credentials. Whale Trail skips identifiable history imported from DeepSeek on the web and counts new rounds you complete in Harness.

<a id="badge-atlas"></a>

## The badge gallery

There are **107 designs**, including two reserved for future releases. Your newest badges appear first. Hover over a regular badge to see how to earn it. A locked hidden badge shows only a name and a placeholder. Open any gallery image below to see it at full size.

[Regular](#badge-atlas-regular) · [2026](#badge-atlas-2026) · [2027](#badge-atlas-2027) · [Annual types](#badge-atlas-mbti) · [Hidden](#badge-atlas-hidden)

<details>
<summary>How to earn badges across all eight series</summary>

| Series | Milestones |
| --- | --- |
| Total days | 1, 3, 7, 14, 30, 60, 100, 180 and 365 active days |
| Streak | 3, 7, 14, 30, 60 and 100 consecutive days |
| Dialogue rounds | 1, 10, 20, 50, 100, 200, 500 and 1,000 completed rounds |
| Token echoes | 1M, 10M, 100M, 1B, 10B and 100B recorded tokens |
| Exploration | Eight badges for using tools, exploring multiple sessions, returning on different days and continuing after context compaction |
| Calendar editions | 24 each in 2026 and 2027. Have a qualifying interaction on the holiday in your profile’s time zone |
| Annual types | Open a year with enough complete records to earn the badge matching your collaboration style |
| Hidden badges | Six designs. Four can currently appear through regular Harness use |

A round starts with your message and ends when the agent finishes a visible reply normally. You can complete many rounds in a single chat. Imported web history is excluded where identifiable. New exchanges in those chats count. Your profile time zone determines the date, with Asia/Shanghai as the default. Token counts use the usage data Harness records.

</details>

<a id="badge-atlas-regular"></a>

### 37 regular designs

From *First Dive* to *A Year with Whales*, the whale and its surroundings change as you reach new milestones. The five series cover nine active-day badges, six streaks, six token totals, eight round counts and eight exploration badges.

[![All 37 regular badges grouped by series and milestone](docs/images/badges-regular.webp)](docs/images/badges-regular.webp)

<a id="badge-atlas-2026"></a>

### 24 holiday designs for 2026

Look for *Whales Welcome Spring* at Lunar New Year and *Moonlit Whale Song* at the Mid-Autumn Festival. The gallery follows the 2026 calendar.

[![The 24 holiday stamps of 2026 with dates and names](docs/images/festivals-2026.webp)](docs/images/festivals-2026.webp)

<a id="badge-atlas-2027"></a>

### 24 holiday designs for 2027

Every holiday gets new artwork. Compare the 2026 *Whales Welcome Spring* with *Lion Dance Afloat*, then [see the matching shop decorations](#star-tide).

[![The 24 holiday stamps of 2027 in date order](docs/images/festivals-2027.webp)](docs/images/festivals-2027.webp)

<a id="badge-atlas-mbti"></a>

### 16 annual types

Every type has a matching outfit. Under **My year at sea → Type**, select **Wardrobe** to go straight to yours. You spend 5,200 coins only when you confirm the purchase. To bring badges and purchases to another computer, use the same `.dshbadge` backup and a version that supports annual types on both devices.

[![All 16 keepers and matching badges in four color groups](docs/images/v40-personas.webp)](docs/images/v40-personas.webp)

<a id="badge-atlas-hidden"></a>

### Six hidden designs

Four can turn up automatically. *Faraway Rendezvous* and *Nesting Dolls* are reserved for later releases.

[![Six mystery stamps for Message in a Bottle, Faraway Rendezvous, Empty Hands, Leap Day Visitor, Nesting Dolls and Ocean in a Bottle](docs/images/badges-hidden.webp)](docs/images/badges-hidden.webp)

## What would you like to see swim by?

We keep adding species, badges and reefs. **Star** the repository to find your way back for the [next update](CHANGELOG.md).

- [Show your tank](https://github.com/ShawnRen57/dsh-whale-trail/discussions/categories/show-and-tell) with a snapshot, a demo link or a [scene code](#scene-share) from the plugin.
- [Share an idea](https://github.com/ShawnRen57/dsh-whale-trail/discussions/categories/ideas), explore the [roadmap](ROADMAP.md#en) or [suggest a new species, badge or encounter](CONTRIBUTING.md#en).
- [Ask a question](https://github.com/ShawnRen57/dsh-whale-trail/discussions/categories/q-a) or [report a bug](https://github.com/ShawnRen57/dsh-whale-trail/issues/new?template=04-bug.yml). Remove personal details from screenshots first.

[Play online](https://shawnren57.github.io/dsh-whale-trail/?lang=en) · [Install](#install) · [GitHub releases](https://github.com/ShawnRen57/dsh-whale-trail/releases/latest) · [Contribute](CONTRIBUTING.md#en)

Whale Trail is an independently maintained community plugin. Available features depend on your Harness version and platform. Original source code is licensed under the [MIT License](LICENSE). The creators reserve rights to original artwork, including sprites, badges and illustrations. Third-party works retain their own licenses.

[Development notes](docs/DEVELOPMENT.md) · [Code and artwork licensing](LICENSING.md) · [Third-party credits and licenses](THIRD_PARTY_NOTICES.md)
