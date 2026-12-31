// src/daily.ts
var coats = ["ginger", "tabby", "calico", "cow", "black"];
var collars = ["none", "collar", "bow", "hat"];
var toys = ["none", "bed", "box", "yarn", "wand"];
var motions = ["stretch", "hair", "read", "note", "tea", "sit", "paint", "watch", "sunset", "yawn", "nap", "whale", "badge", "fish", "welcome", "sleep", "groom", "catstretch", "light", "paw", "brush", "tease", "chase", "snuggle", "together", "gift", "celebrate", "signal"];

// src/remote.ts
import { z } from "zod";
import { createTypertRemoteInfo } from "@deepseek-ai/dsh-typert-protocol/remote-info";

// src/year-personas.ts
var PERSONA_CODES = [
  "INTJ",
  "INTP",
  "ENTJ",
  "ENTP",
  "INFJ",
  "INFP",
  "ENFJ",
  "ENFP",
  "ISTJ",
  "ISFJ",
  "ESTJ",
  "ESFJ",
  "ISTP",
  "ISFP",
  "ESTP",
  "ESFP"
];
var personas = {
  INTJ: {
    name: ["\u6DF1\u6D77\u5EFA\u7B51\u5E08", "Abyss Architect"],
    phrase: ["\u4F60\u5728\u6D77\u9762\u4E4B\u4E0B\uFF0C\u642D\u8D77\u6574\u5EA7\u57CE\u5E02\u3002", "You build cities beneath the waves."],
    hint: ["\u8BA9 Agent \u753B\u51FA\u6A21\u5757\u4F9D\u8D56\uFF0C\u518D\u5708\u51FA\u6539\u52A8\u540E\u5F71\u54CD\u6700\u5927\u7684\u90A3\u4E00\u5904\u3002", "Ask your agent to map dependencies and flag the change with the widest impact."]
  },
  INTP: {
    name: ["\u661F\u56FE\u5B66\u8005", "Star Mapper"],
    phrase: ["\u4E24\u9897\u76F8\u9694\u5F88\u8FDC\u7684\u661F\uFF0C\u4F60\u504F\u80FD\u8FDE\u6210\u7EBF\u3002", "You connect distant stars."],
    hint: ["\u6311\u4E00\u4E2A\u6700\u6709\u628A\u63E1\u7684\u63A8\u8BBA\uFF0C\u8BA9 Agent \u627E\u51FA\u80FD\u63A8\u7FFB\u5B83\u7684\u6700\u5C0F\u53CD\u4F8B\u3002", "Give your agent a favourite theory and ask for the smallest counterexample."]
  },
  ENTJ: {
    name: ["\u8230\u961F\u6307\u6325\u5B98", "Fleet Captain"],
    phrase: ["\u4F60\u628A\u5927\u95EE\u9898\uFF0C\u5206\u7ED9\u51E0\u6761\u822A\u7EBF\u3002", "One mission, many routes."],
    hint: ["\u8BA9\u4E0D\u540C Agent \u72EC\u7ACB\u53D6\u8BC1\uFF0C\u6C47\u5408\u65F6\u5148\u770B\u7ED3\u8BBA\u4E92\u76F8\u51B2\u7A81\u7684\u5730\u65B9\u3002", "Send agents to gather evidence independently. Compare disagreements first."]
  },
  ENTP: {
    name: ["\u5947\u60F3\u53D1\u660E\u5BB6", "Tide Inventor"],
    phrase: ["\u6BCF\u4E2A\u95EE\u53F7\uFF0C\u90FD\u662F\u4E00\u679A\u5F85\u8BD5\u5C04\u7684\u706B\u7BAD\u3002", "Each question is a rocket on the pad."],
    hint: ["\u7ED9 Agent \u4E00\u4E2A\u53CD\u5E38\u7684\u9650\u5236\uFF0C\u518D\u7528\u540C\u4E00\u7EC4\u6837\u4F8B\u6BD4\u8F83\u65B0\u65E7\u65B9\u6848\u3002", "Give your agent an odd constraint, then compare both designs on the same examples."]
  },
  INFJ: {
    name: ["\u706F\u5854\u5F15\u8DEF\u4EBA", "Beacon Guide"],
    phrase: ["\u4F60\u5728\u4E00\u4E32\u8FFD\u95EE\u91CC\uFF0C\u70B9\u4EAE\u8FDC\u5904\u7684\u5CB8\u3002", "Your questions light a distant shore."],
    hint: ["\u8BF7 Agent \u4ECE\u4E24\u4EFD\u8D44\u6599\u91CC\u5404\u627E\u4E00\u6761\u7EBF\u7D22\uFF0C\u5199\u51FA\u5B83\u4EEC\u5171\u540C\u6307\u5411\u7684\u95EE\u9898\u3002", "Ask your agent for a clue from each of two sources and the question they share."]
  },
  INFP: {
    name: ["\u9CB8\u6B4C\u8BD7\u4EBA", "Whale Poet"],
    phrase: ["\u4E00\u58F0\u9CB8\u6B4C\uFF0C\u5728\u4F60\u624B\u91CC\u6709\u4E86\u4E0B\u6587\u3002", "You answer the whale\u2019s song."],
    hint: ["\u8BA9 Agent \u4FDD\u7559\u4F60\u6700\u559C\u6B22\u7684\u4E00\u53E5\u8BDD\uFF0C\u56F4\u7ED5\u5B83\u5199\u51FA\u4E24\u79CD\u622A\u7136\u4E0D\u540C\u7684\u5F00\u5934\u3002", "Keep one favourite line. Ask your agent to write two very different openings around it."]
  },
  ENFJ: {
    name: ["\u6F6E\u6C50\u9886\u822A\u5458", "Tide Pilot"],
    phrase: ["\u4F60\u80FD\u8BA9\u4E0D\u540C\u7684\u8239\uFF0C\u770B\u89C1\u540C\u4E00\u5EA7\u706F\u5854\u3002", "Many ships, one beacon."],
    hint: ["\u8BF7 Agent \u5206\u522B\u7528\u5F00\u53D1\u8005\u548C\u7528\u6237\u7684\u53E3\u543B\u63CF\u8FF0\u76EE\u6807\uFF0C\u518D\u63D0\u70BC\u51FA\u4E00\u6761\u5171\u540C\u7684\u9A8C\u6536\u6807\u51C6\u3002", "Ask your agent to state the goal as a user and as a developer, then agree on one test."]
  },
  ENFP: {
    name: ["\u73CA\u745A\u63A2\u9669\u5BB6", "Reef Explorer"],
    phrase: ["\u62D0\u8FC7\u8FD9\u7247\u73CA\u745A\uFF0C\u53C8\u662F\u4E00\u7247\u65B0\u6D77\u3002", "A new sea around every reef."],
    hint: ["\u4ECE\u4E24\u4E2A\u4F1A\u8BDD\u5404\u5E26\u8D70\u4E00\u4E2A\u597D\u70B9\u5B50\uFF0C\u8BA9 Agent \u8BBE\u8BA1\u4E00\u6B21\u80FD\u540C\u65F6\u9A8C\u8BC1\u5B83\u4EEC\u7684\u5C0F\u5B9E\u9A8C\u3002", "Pick an idea from each of two chats. Have your agent test both in a single experiment."]
  },
  ISTJ: {
    name: ["\u822A\u6D77\u8BB0\u5F55\u5B98", "Log Keeper"],
    phrase: ["\u6BCF\u4E00\u9053\u6D6A\uFF0C\u90FD\u80FD\u5728\u65E5\u5FD7\u91CC\u627E\u5230\u5750\u6807\u3002", "Every wave has a place in your log."],
    hint: ["\u8BA9 Agent \u5728\u6536\u5DE5\u65F6\u7559\u4E0B\u53D8\u66F4\u6E05\u5355\u3001\u590D\u73B0\u6B65\u9AA4\u548C\u4E00\u6761\u5C1A\u672A\u9A8C\u8BC1\u7684\u5047\u8BBE\u3002", "End the day with a change list, steps to reproduce and one untested assumption."]
  },
  ISFJ: {
    name: ["\u73CD\u73E0\u5B88\u62A4\u8005", "Pearl Keeper"],
    phrase: ["\u4F60\u628A\u6563\u843D\u7684\u7EC6\u8282\uFF0C\u4E32\u6210\u4E00\u6761\u73CD\u73E0\u94FE\u3002", "You thread small details into pearls."],
    hint: ["\u4E0B\u6B21\u6539\u52A8\u524D\uFF0C\u5148\u548C Agent \u7EA6\u5B9A\u4E09\u4EF6\u9700\u8981\u4FDD\u6301\u539F\u6837\u7684\u4E8B\uFF0C\u5B8C\u6210\u540E\u9010\u9879\u6838\u5BF9\u3002", "Agree on three things to preserve with your agent. Check them after the change."]
  },
  ESTJ: {
    name: ["\u6E2F\u6E7E\u603B\u7763", "Harbour Master"],
    phrase: ["\u6F6E\u6C34\u4E00\u5230\uFF0C\u6BCF\u8258\u8239\u90FD\u6709\u81EA\u5DF1\u7684\u6CCA\u4F4D\u3002", "Every ship has a berth at high tide."],
    hint: ["\u7ED9\u6BCF\u4E2A\u5E76\u884C\u4EFB\u52A1\u6307\u5B9A\u4E00\u4EFD\u4EA7\u7269\u548C\u4E00\u4E2A\u9A8C\u6536\u6837\u4F8B\uFF0C\u6700\u540E\u8BA9 Agent \u68C0\u67E5\u4EA4\u63A5\u5904\u3002", "Set a deliverable and a test for each task, then ask your agent to check the handoffs."]
  },
  ESFJ: {
    name: ["\u6D77\u6E7E\u62DB\u5F85\u5B98", "Bay Host"],
    phrase: ["\u4F60\u628A\u964C\u751F\u7684\u7801\u5934\uFF0C\u53D8\u6210\u4E86\u719F\u6089\u7684\u5BB6\u3002", "You make a new port feel like home."],
    hint: ["\u8BF7 Agent \u628A\u8FD9\u6B21\u8DD1\u901A\u7684\u6D41\u7A0B\u5199\u6210\u4E00\u4EFD\u65B0\u4EBA\u80FD\u7167\u7740\u5B8C\u6210\u7684\u4E09\u6B65\u6307\u5357\u3002", "Ask your agent to turn a working process into three steps a newcomer can follow."]
  },
  ISTP: {
    name: ["\u6F5C\u822A\u6280\u5E08", "Dive Mechanic"],
    phrase: ["\u542C\u4E00\u542C\u5F15\u64CE\uFF0C\u4F60\u5C31\u60F3\u62C6\u5F00\u6765\u770B\u770B\u3002", "A humming engine invites a closer look."],
    hint: ["\u8BA9 Agent \u628A\u6545\u969C\u7F29\u6210\u4E00\u4E2A\u80FD\u91CD\u73B0\u7684\u5C0F\u6837\u4F8B\uFF0C\u4FEE\u597D\u540E\u518D\u7528\u5B83\u590D\u6D4B\u3002", "Ask your agent for a minimal failing case. Run it again after the fix."]
  },
  ISFP: {
    name: ["\u6D6A\u82B1\u753B\u5E08", "Wave Painter"],
    phrase: ["\u518D\u8C03\u4E00\u7B14\uFF0C\u6D6A\u82B1\u5C31\u6709\u4E86\u81EA\u5DF1\u7684\u5149\u3002", "One more stroke and the waves glow."],
    hint: ["\u8BA9 Agent \u6BCF\u6B21\u53EA\u6539\u4E00\u4E2A\u7EC6\u8282\uFF0C\u628A\u524D\u540E\u4E24\u7248\u5E76\u6392\u770B\uFF0C\u518D\u51B3\u5B9A\u7559\u4E0B\u54EA\u4E00\u7248\u3002", "Ask your agent to change one detail at a time. Compare each version side by side."]
  },
  ESTP: {
    name: ["\u6025\u6D41\u8235\u624B", "Rapid Rider"],
    phrase: ["\u4F60\u4E00\u8F6C\u8235\uFF0C\u6D6A\u5934\u5C31\u6210\u4E86\u8DF3\u677F\u3002", "You turn a wave into a springboard."],
    hint: ["\u52A8\u624B\u524D\u8BA9 Agent \u5199\u4E0B\u64A4\u56DE\u6539\u52A8\u7684\u529E\u6CD5\uFF0C\u518D\u7528\u4E00\u4E2A\u5C0F\u6837\u4F8B\u8BD5\u6C34\u3002", "Have your agent write a rollback plan, then test the waters with a small example."]
  },
  ESFP: {
    name: ["\u6D77\u661F\u4E50\u624B", "Starfish Bard"],
    phrase: ["\u65B0\u8BDD\u9898\u4E00\u54CD\uFF0C\u4F60\u5C31\u80FD\u63A5\u4E0A\u8282\u62CD\u3002", "You catch the beat of each new idea."],
    hint: ["\u8BF7 Agent \u628A\u6210\u679C\u6392\u6210\u4E00\u6BB5 30 \u79D2\u6F14\u793A\uFF0C\u7B2C\u4E00\u5E55\u5C31\u5C55\u793A\u6700\u6709\u8DA3\u7684\u53D8\u5316\u3002", "Ask your agent to script a 30-second demo that opens with the most interesting change."]
  }
};
function personaFor(code, en = false) {
  const p = personas[code], i = en ? 1 : 0;
  return { code, name: p.name[i], phrase: p.phrase[i], hint: p.hint[i] };
}

// src/partner-catalog.ts
var personaOutfit = (code) => "mbti-" + code.toLowerCase();
var outfitPersona = (style) => style.slice(5).toUpperCase();
var personaOutfits = PERSONA_CODES.map(personaOutfit);
var personaKeys = new Set(personaOutfits);
var isPersonaOutfit = (style) => personaKeys.has(style);
var outfitBadge = (style) => "mbti." + style.slice(5);
var PERSONA_PRICE = 5200;
var personaGoods = Object.fromEntries(PERSONA_CODES.map((code) => [
  personaOutfit(code),
  [personaFor(code).name, personaFor(code, true).name, PERSONA_PRICE]
]));
var goods = {
  coffee: ["\u5348\u540E\u5496\u5561", "Coffee break", 2600],
  surf: ["\u73CA\u745A\u6D77\u5047\u671F", "Coral surf", 6200],
  sakura: ["\u82B1\u89C1\u6D74\u8863", "Sakura yukata", 4800],
  collar: ["\u94C3\u94DB\u9879\u5708", "Bell collar", 480],
  bow: ["\u4E1D\u7ED2\u9886\u7ED3", "Velvet bow", 760],
  hat: ["\u6C34\u624B\u5E3D", "Sailor hat", 1150],
  bed: ["\u8F6F\u7ED2\u732B\u7A9D", "Cloud bed", 1350],
  box: ["\u5C0F\u7EB8\u7BB1", "Cardboard box", 420],
  yarn: ["\u6BDB\u7EBF\u7403", "Yarn ball", 650],
  wand: ["\u9017\u732B\u68D2", "Feather wand", 980],
  ...personaGoods
};
var partnerProduct = (key) => "partner-" + key;
var partnerItems = Object.keys(goods).map((key) => {
  const [name, enName, price] = goods[key];
  const item = { id: partnerProduct(key), name, enName, price, category: "regular", slot: "partner", description: name, enDescription: enName };
  if (!isPersonaOutfit(key)) return item;
  const prefix = outfitPersona(key) + " \xB7 ";
  return { ...item, name: prefix + name, enName: prefix + enName, badgeId: outfitBadge(key) };
});

// src/partner.ts
var dailyOutfits = ["auto", "base", "rain", "researcher", "captain", "coffee", "beach", "polar", "astro", "spring", "winter", "star", "surf", "sakura", "pearl", "navigator"];
var outfits = [...dailyOutfits, ...personaOutfits];
var partnerActions = ["motion", "status", "prepare", "take", "invite", "configure", "back", "water", "hide", "show", "wave", "cuddle", "play", "test", "mute", "unmute", "snooze"];

// src/remote.ts
var time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
var partnerOptions = z.strictObject({
  coat: z.enum(coats),
  collar: z.enum(collars),
  toy: z.enum(toys),
  port: z.boolean(),
  rare: z.boolean().optional(),
  motion: z.enum(motions).optional(),
  size: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  locked: z.boolean(),
  passthrough: z.boolean(),
  topmost: z.boolean(),
  english: z.boolean(),
  reduced: z.boolean(),
  outfit: z.enum(outfits),
  seasonal: z.boolean(),
  sky: z.enum(["auto", "off", "clear", "overcast", "rain", "snow", "aurora", "meteor", "plankton", "bloom", "whales"]),
  lighting: z.enum(["auto", "dawn", "day", "dusk", "night"]),
  offwork: z.boolean(),
  agent: z.boolean(),
  quiet: z.boolean(),
  quietStart: time,
  quietEnd: time,
  offworkAt: z.array(z.number().int().nonnegative()).max(32)
});
var requestSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("snapshot") }),
  z.strictObject({ type: z.literal("review-year"), profile: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), year: z.number().int().min(1970).max(9999) }),
  z.strictObject({ type: z.literal("year-letter"), profile: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), year: z.number().int().min(1970).max(9999), english: z.boolean(), ticket: z.string().uuid().optional() }),
  z.strictObject({ type: z.literal("year-spend"), profile: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), year: z.number().int().min(1970).max(9999) }),
  z.strictObject({ type: z.literal("sprite"), digest: z.string().regex(/^[a-f0-9]{64}$/) }),
  z.strictObject({
    type: z.literal("partner"),
    profile: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
    action: z.enum(partnerActions),
    options: partnerOptions.optional(),
    focusMinutes: z.number().int().min(0).max(180).optional()
  }),
  z.strictObject({ type: z.literal("badge-art"), ids: z.array(z.string().min(1).max(128)).max(96) }),
  z.strictObject({ type: z.literal("aquarium-status") }),
  z.strictObject({ type: z.literal("buy-item"), itemId: z.string().min(1).max(128), equipped: z.boolean().optional() }),
  z.strictObject({ type: z.literal("equip-item"), itemId: z.string().min(1).max(128), equipped: z.boolean() }),
  z.strictObject({ type: z.literal("set-aquarium"), aquarium: z.unknown(), equipped: z.array(z.string().min(1).max(128)).max(128).optional() }),
  z.strictObject({ type: z.literal("preferences"), preferences: z.unknown() }),
  z.strictObject({ type: z.literal("preview-aquarium"), aquarium: z.unknown() }),
  z.strictObject({ type: z.literal("backup") }),
  z.strictObject({
    type: z.literal("sync-journal"),
    profile: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
    observations: z.record(z.string().regex(/^[a-z0-9:-]{1,80}$/), z.number().int().positive().nullable())
  }),
  z.strictObject({ type: z.literal("list-backups"), profile: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/) }),
  z.strictObject({ type: z.literal("inspect-local"), profile: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), id: z.string().uuid() }),
  z.strictObject({ type: z.literal("restore-local"), profile: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), id: z.string().uuid(), stamp: z.string().regex(/^[0-9a-f]{64}$/) }),
  z.strictObject({ type: z.literal("inspect"), text: z.string().max(50 * 1024 * 1024) }),
  z.strictObject({ type: z.literal("restore"), stamp: z.string().regex(/^[0-9a-f]{64}$/).optional(), text: z.string().max(50 * 1024 * 1024) })
]);
var input = { mode: "strict", typeSymbol: "dsh-whale-trail#Request", create: () => requestSchema, jsonSchema: z.toJSONSchema(requestSchema) };
var TYPERT_REMOTE = createTypertRemoteInfo({ package: "dsh-whale-trail", methods: { "whaleTrail/request": { service: "whaleTrail", invocation: { kind: "direct" }, parameters: [{ name: "request", source: "json", codec: input, strictCodec: input }], result: { mode: "strict", typeSymbol: "dsh-whale-trail#Response", create: () => z.json() } } } }, z);

// src/typert.ts
var TYPERT = { package: "dsh-whale-trail", face: "host", schemas: [], get invocations() {
  return TYPERT_REMOTE.descriptors;
}, model: { services: [], events: [], objects: [] } };
export {
  TYPERT
};
//# sourceMappingURL=typert.js.map
