var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name3, symbol) => (symbol = Symbol[name3]) ? symbol : Symbol.for("Symbol." + name3);
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj3, key, value) => key in obj3 ? __defProp(obj3, key, { enumerable: true, configurable: true, writable: true, value }) : obj3[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)];
var __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"];
var __expectFn = (fn) => fn !== void 0 && typeof fn !== "function" ? __typeError("Function expected") : fn;
var __decoratorContext = (kind, name3, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name: name3, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) });
var __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]);
var __runInitializers = (array, flags, self, value) => {
  for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
};
var __decorateElement = (array, flags, name3, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16);
  var j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5];
  var initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = []);
  var desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name3]() {
    return __privateGet(this, extra);
  }, set [name3](x) {
    return __privateSet(this, extra, x);
  } }, name3));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name3) : __name(target, name3);
  for (var i = decorators.length - 1; i >= 0; i--) {
    ctx = __decoratorContext(k, name3, done = {}, array[3], extraInitializers);
    if (k) {
      ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name3 in x };
      if (k ^ 3) access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name3];
      if (k > 2) access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name3] = y;
    }
    it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1;
    if (k ^ 4 || it === void 0) __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it);
    else if (typeof it !== "object" || it === null) __typeError("Object expected");
    else __expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn);
  }
  return k || __decoratorMetadata(array, target), desc && __defProp(target, name3, desc), p ? k ^ 4 ? extra : desc : target;
};
var __publicField = (obj3, key, value) => __defNormalProp(obj3, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj3, member, msg) => member.has(obj3) || __typeError("Cannot " + msg);
var __privateIn = (member, obj3) => Object(obj3) !== obj3 ? __typeError('Cannot use the "in" operator on this value') : member.has(obj3);
var __privateGet = (obj3, member, getter) => (__accessCheck(obj3, member, "read from private field"), getter ? getter.call(obj3) : member.get(obj3));
var __privateSet = (obj3, member, value, setter) => (__accessCheck(obj3, member, "write to private field"), setter ? setter.call(obj3, value) : member.set(obj3, value), value);
var __privateMethod = (obj3, member, method) => (__accessCheck(obj3, member, "access private method"), method);

// src/letter-model.ts
import { randomUUID } from "node:crypto";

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

// src/year-insights.ts
var num = (n) => n.toLocaleString("en-US");
var pad = (n) => String(n).padStart(2, "0");
var ratio = (a, b) => b ? Math.round(100 * a / b) + "%" : "\u2014";
var groupNames = {
  find: ["\u68C0\u7D22\u4E0E\u9605\u8BFB", "Research"],
  build: ["\u5199\u5165\u4E0E\u4FEE\u6539", "Editing"],
  run: ["\u6267\u884C\u4E0E\u9A8C\u8BC1", "Execution"],
  team: ["\u534F\u4F5C\u4E0E\u59D4\u6D3E", "Delegation"],
  other: ["\u5176\u4ED6\u5DE5\u5177", "Other tools"]
};
function busiestWindow(hours) {
  let start = 0, count3 = 0;
  for (let h = 0; h < 24; h++) {
    let n = 0;
    for (let i = 0; i < 6; i++) n += hours[(h + i) % 24];
    if (n > count3) {
      start = h;
      count3 = n;
    }
  }
  return { start, count: count3 };
}
function makeInsight(y, en = false) {
  const t = (cn, us) => en ? us : cn;
  const log = y.log, n = y.dialogues;
  const hours = log?.hours ?? [];
  const groups = Object.keys(groupNames).sort((a, b) => log ? log.groups[b] - log.groups[a] : 0);
  const common = {
    night: hours.reduce((a, total, h) => a + (h >= 22 || h < 5 ? total : 0), 0),
    peakIndex: hours.length ? hours.indexOf(Math.max(...hours)) : 0,
    groups
  };
  const axes = [];
  if (n < 3 || !log || !log.sessions || hours.length !== 24 || hours.reduce((a, b) => a + b, 0) !== n) return {
    ...common,
    code: "00",
    axes,
    name: t("\u521D\u822A\u89C1\u4E60\u751F", "First Voyager"),
    phrase: t("\u7B2C\u4E00\u884C\u822A\u6D77\u65E5\u5FD7\uFF0C\u7559\u7ED9\u597D\u5947\u5FC3\u3002", "It all starts with curiosity."),
    proof: n < 3 ? t("\u6EE1 3 \u8F6E\u5B8C\u6574\u5BF9\u8BDD\u540E\uFF0C\u9CB8\u9C7C\u5A18\u4F1A\u6362\u4E0A\u4F60\u7684\u5E74\u5EA6\u4EBA\u683C\u88C5\u626E\u3002", "Complete three rounds to reveal your annual character.") : t("\u8FD9\u5E74\u7684\u4F1A\u8BDD\u6216\u65F6\u6BB5\u8BB0\u5F55\u4E0D\u5B8C\u6574\uFF0C\u6682\u65F6\u4FDD\u7559\u521D\u822A\u88C5\u626E\u3002", "Incomplete thread or time data for this year. Your first voyage look stays on."),
    hint: t("\u8BD5\u7740\u8BA9 Agent \u5148\u5217\u51FA\u4E24\u79CD\u65B9\u6848\uFF0C\u518D\u7ED9\u5B83\u4E00\u4E2A\u9009\u65B9\u6848\u7684\u6807\u51C6\u3002", "Ask for two approaches, then give your agent one criterion to choose by.")
  };
  const { sessions, toolRounds, maxRounds, tools } = log;
  const threads = num(sessions) + (sessions === 1 ? " thread" : " threads");
  const { team, find, build, run: run2 } = log.groups;
  const delegates = team >= 3 && team * 100 >= tools * 8;
  const outward = delegates || sessions * 3 > n;
  axes.push({
    letter: outward ? "E" : "I",
    other: outward ? "I" : "E",
    label: delegates ? t("\u5206\u5DE5\u534F\u4F5C", "Delegation") : outward ? t("\u591A\u7EBF\u5C55\u5F00", "Broad reach") : t("\u4E13\u6CE8\u6DF1\u6316", "Deep focus"),
    proof: delegates ? t("\u534F\u4F5C\u59D4\u6D3E " + num(team) + " \u6B21\uFF0C\u5360 " + ratio(team, tools), num(team) + " delegation calls \xB7 " + ratio(team, tools)) : t(num(n) + " \u8F6E\u5206\u5E03\u5728 " + num(sessions) + " \u4E2A\u4F1A\u8BDD", num(n) + " rounds in " + threads)
  });
  const actions = build + run2, tied = find === actions;
  const explore = tied ? maxRounds >= 4 : find > actions;
  axes.push({
    letter: explore ? "N" : "S",
    other: explore ? "S" : "N",
    label: tied ? explore ? t("\u5EF6\u4F38\u8FFD\u95EE", "Long threads") : t("\u77ED\u7A0B\u95EE\u7B54", "Short threads") : explore ? t("\u68C0\u7D22\u63A2\u7D22", "Research") : t("\u52A8\u624B\u5B9E\u8DF5", "Hands-on"),
    proof: tied ? t("\u53C2\u8003\u6700\u957F\u4F1A\u8BDD\uFF0C\u5171 " + num(maxRounds) + " \u8F6E", "Longest thread \xB7 " + num(maxRounds) + (maxRounds === 1 ? " round" : " rounds")) : t("\u68C0\u7D22\u9605\u8BFB " + num(find) + " \u6B21\uFF0C\u6539\u5199\u6267\u884C " + num(actions) + " \u6B21", "Reads " + num(find) + " \xB7 Edits or runs " + num(actions))
  });
  const assisted = toolRounds * 2 >= n;
  axes.push({
    letter: assisted ? "T" : "F",
    other: assisted ? "F" : "T",
    label: assisted ? t("\u5DE5\u5177\u9A71\u52A8", "Tool-led") : t("\u5BF9\u8BDD\u63A8\u8FDB", "Chat-led"),
    proof: t(
      num(toolRounds) + " \u8F6E\u6709\u5DE5\u5177\u8BB0\u5F55\uFF0C\u5360 " + ratio(toolRounds, n),
      num(toolRounds) + (toolRounds === 1 ? " round" : " rounds") + " with tools \xB7 " + ratio(toolRounds, n)
    )
  });
  const { start, count: count3 } = busiestWindow(hours);
  const concentrated = count3 * 5 >= n * 3;
  const end = start + 6;
  const window = pad(start) + ":00\u2013" + pad(end > 24 ? end - 24 : end) + ":00";
  axes.push({
    letter: concentrated ? "J" : "P",
    other: concentrated ? "P" : "J",
    label: concentrated ? t("\u65F6\u6BB5\u96C6\u4E2D", "Focused hours") : t("\u65F6\u6BB5\u7075\u6D3B", "Flexible hours"),
    proof: t("\u9AD8\u5CF0 " + window + " \u5360 " + ratio(count3, n), "Peak " + window + " \xB7 " + ratio(count3, n))
  });
  const code = `${outward ? "E" : "I"}${explore ? "N" : "S"}${assisted ? "T" : "F"}${concentrated ? "J" : "P"}`;
  const proof = t(
    "\u8FD9\u4E00\u5E74\uFF0C\u4F60\u5728 " + num(sessions) + " \u4E2A\u4F1A\u8BDD\u91CC\u5B8C\u6210\u4E86 " + num(n) + " \u8F6E\u5BF9\u8BDD\uFF0C\u5176\u4E2D " + num(toolRounds) + " \u8F6E\u6709\u6210\u529F\u7684\u5DE5\u5177\u8C03\u7528\u3002",
    "You finished " + num(n) + " rounds in " + threads + " this year, " + num(toolRounds) + " with verified tool calls."
  );
  return { ...common, ...personaFor(code, en), axes, proof };
}

// src/year-tide.ts
function letterFacts(y, en = false) {
  const l = y.log, d = l.depth, t = (cn, us) => en ? us : cn;
  const rows = [
    [t("\u5E74\u4EFD", "Year"), y.year],
    [t("\u6D3B\u8DC3\u5929\u6570", "Days active"), y.days],
    [t("\u5BF9\u8BDD\u8F6E\u6B21", "Rounds"), y.dialogues],
    [t("\u4F1A\u8BDD\u6570", "Threads"), l.sessions],
    [t("\u5355\u4F1A\u8BDD\u6700\u591A\u8F6E\u6B21", "Longest thread"), l.maxRounds],
    [t("\u540C\u4E00\u4F1A\u8BDD\u6700\u591A\u6D3B\u8DC3\u5929\u6570", "Most days on one thread"), l.crossDays],
    [t("\u540C\u4F1A\u8BDD\u6700\u957F\u56DE\u8BBF\u95F4\u9694\uFF08\u5929\uFF09", "Longest return gap in days"), d?.returnVisit?.elapsed ?? 0],
    [t("\u6709\u5DE5\u5177\u7684\u8F6E\u6B21", "Rounds with tools"), l.toolRounds],
    ...["find", "build", "run", "team"].map((k) => [groupNames[k][+en], l.groups[k]])
  ];
  return rows.map(([name3, n], i) => name3 + " \xB7 " + (i === 0 ? String(n) : num(n))).join("\n");
}

// src/letter-model.ts
function route(ctx) {
  const model = ctx.get?.("agentDefaultModel");
  const llm = ctx.get?.("llm");
  const selected = model?.currentSelection?.();
  if (!llm?.prepareCall || !selected?.provider || !selected.model) throw Error("Unavailable");
  return { llm, provider: selected.provider, model: selected.model };
}
function parseVerse(raw, en) {
  const body = raw.trim().replace(/^\x60{3}(?:json)?\s*/i, "").replace(/\s*\x60{3}$/, "");
  const result = JSON.parse(body);
  function line(text, max) {
    if (typeof text !== "string" || !text.trim() || Array.from(text.trim()).length > max || /[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]|https?:|www\./i.test(text)) throw Error("Unexpected text");
    return text.trim();
  }
  if (!Array.isArray(result.lines) || result.lines.length !== 4) throw Error("Expected four lines");
  return { lines: result.lines.map((s) => line(s, en ? 62 : 30)), wish: line(result.wish, en ? 136 : 62) };
}
var AnnualLetter = class {
  ctx;
  pending;
  controller;
  constructor(ctx) {
    this.ctx = ctx;
  }
  stop() {
    this.controller?.abort();
    this.pending = void 0;
  }
  preview(y, en) {
    if (!y.dialogues || !y.log || this.controller) return null;
    try {
      const { provider, model } = route(this.ctx);
      const preview = { ticket: randomUUID(), model: provider + " / " + model, facts: letterFacts(y, en) };
      this.pending = { ...preview, year: y.year, en, provider, modelId: model, expires: Date.now() + 3e5 };
      return preview;
    } catch {
      return null;
    }
  }
  async compose(y, en, ticket) {
    const p = this.pending;
    if (!p || p.ticket !== ticket || p.year !== y.year || p.en !== en || p.expires < Date.now() || this.controller) return null;
    this.pending = void 0;
    const controller = this.controller = new AbortController();
    const timeout2 = setTimeout(() => controller.abort(), 45e3);
    const signal = controller.signal;
    const aborted = new Promise((resolve2) => signal.addEventListener("abort", () => resolve2(null), { once: true }));
    try {
      return await Promise.race([aborted, this.write(y, en, p, signal)]);
    } catch {
      return null;
    } finally {
      clearTimeout(timeout2);
      this.controller = void 0;
    }
  }
  async write(y, en, p, signal) {
    const { llm, provider, model } = route(this.ctx);
    if (provider !== p.provider || model !== p.modelId || !y.log || !y.dialogues || letterFacts(y, en) !== p.facts) return null;
    const call = await llm.prepareCall({ provider, model, maxTokens: 1200 }, signal, (controls, info2) => {
      const effort = info2.reasoning?.efforts?.[0]?.id;
      return effort ? { ...controls, reasoningEffort: effort } : controls;
    });
    signal.throwIfAborted();
    const system = en ? 'Write a quiet four-line free verse poem to someone working with AI. Weave one true detail from the anonymous counts into a concrete ocean image. End with a personal wish for next year. No invented work, projects, time saved, judgments, gender, or predictions. Only JSON {"lines":["","","",""],"wish":""}, English, each line at most 46 characters, wish at most 96.' : '\u4F60\u662F\u9CB8\u8FF9\u7684\u706F\u5854\u5B88\u671B\u8005\u3002\u6839\u636E\u8FD9\u4E00\u5E74\u7684\u533F\u540D\u7EDF\u8BA1\uFF0C\u5199\u7ED9\u4E0E AI \u4E00\u8D77\u5DE5\u4F5C\u7684\u4EBA\u4E00\u9996\u56DB\u884C\u4E2D\u6587\u81EA\u7531\u8BD7\u548C\u4E00\u53E5\u6765\u5E74\u5BC4\u8BED\u3002\u9009\u4E00\u4E2A\u771F\u5B9E\u7EC6\u8282\u5199\u6210\u5177\u4F53\u7684\u6D77\u8FB9\u753B\u9762\uFF0C\u7559\u767D\uFF0C\u514B\u5236\uFF0C\u907F\u514D\u5806\u780C\u6570\u5B57\u548C\u5957\u8BDD\u3002\u4E0D\u865A\u6784\u804C\u4E1A\u3001\u9879\u76EE\u3001\u60C5\u7EEA\u3001\u6210\u679C\u3001\u5BF9\u8BDD\u5185\u5BB9\u6216\u8282\u7701\u7684\u65F6\u95F4\u3002\u53EA\u8F93\u51FA JSON {"lines":["","","",""],"wish":""}\u3002\u8BD7\u6BCF\u884C\u6700\u591A 22 \u5B57\uFF0C\u5BC4\u8BED\u6700\u591A 45 \u5B57\u3002';
    const messages = [{ id: randomUUID(), role: "user", content: [{ type: "text", text: p.facts }], source: { kind: "whale-trail-year" } }];
    const parts = /* @__PURE__ */ new Map();
    let complete = false;
    for await (const chunk of call.stream({ ...call.config, messages, system, signal })) {
      signal.throwIfAborted();
      if (chunk.type === "finish") {
        complete = chunk.reason?.kind === "stop";
        break;
      }
      if (chunk.type === "text-delta") parts.set(chunk.index, (parts.get(chunk.index) ?? "") + (chunk.text ?? ""));
      if (chunk.type === "block-end" && chunk.block?.type === "text") parts.set(chunk.index, chunk.block.text);
      if (parts.size > 20 || [...parts.values()].join("").length > 4096) return null;
    }
    return complete && !signal.aborted ? parseVerse([...parts.values()].join(""), en) : null;
  }
};

// src/year-usage.ts
import { setImmediate } from "node:timers/promises";

// src/year-spend.ts
var holidays = {
  2025: [[101, 101], [128, 204], [404, 406], [501, 505], [531, 602], [1001, 1008]],
  2026: [[101, 103], [215, 223], [404, 406], [501, 505], [619, 621], [925, 927], [1001, 1007]],
  2027: [[101, 103], [205, 213], [403, 405], [501, 505], [609, 609], [915, 915], [1001, 1007]]
};
function peakAt(time2) {
  const date = new Date(time2 + 8 * 36e5);
  const h = date.getUTCHours(), day = date.getUTCDay();
  if (day === 0 || day === 6 || !(h >= 9 && h < 12 || h >= 14 && h < 18)) return false;
  const md = (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
  return !holidays[date.getUTCFullYear()]?.some(([a, b]) => md >= a && md <= b);
}
function tariff(route2) {
  if (typeof route2 !== "string") return "unknown";
  const id3 = route2.toLowerCase().split("/").pop();
  if (/^deepseek-v4-pro(?:-|$)/.test(id3)) return "pro";
  if (/^deepseek-(?:v4(?:\.1)?-)?flash(?:-|$)/.test(id3)) return "flash";
  return "unknown";
}
var count = (n) => Number.isSafeInteger(n) && Number(n) >= 0;
function equivalent(line, model, usage2 = {}) {
  const input2 = usage2.inputTokens, output = usage2.outputTokens, read = usage2.cacheReadTokens ?? 0, write = usage2.cacheWriteTokens ?? 0;
  const split = [input2, output, read, write].every(count) && Number(input2) + Number(output) + Number(read) + Number(write) === line.tokens;
  const [cached, regular2, completion] = model === "pro" ? [15, 450, 1350] : [2, 100, 400];
  const subtotal = split ? (Number(input2) + Number(write)) * regular2 + Number(read) * cached + Number(output) * completion : line.tokens * regular2;
  return { units: subtotal * (peakAt(line.time) ? 2 : 1), assumedSplit: split ? 0 : line.tokens, assumedModel: model === "unknown" ? line.tokens : 0 };
}

// src/year-usage.ts
var obj = (v) => v && typeof v === "object" ? v : {};
function settlement(raw) {
  const u = obj(raw);
  const count3 = (value) => Number.isSafeInteger(value) && Number(value) >= 0 ? Number(value) : void 0;
  const input2 = count3(u.inputTokens), output = count3(u.outputTokens);
  const tokens = count3(u.totalTokens) ?? (input2 !== void 0 && output !== void 0 ? input2 + output + (count3(u.cacheReadTokens) ?? 0) + (count3(u.cacheWriteTokens) ?? 0) : void 0);
  return tokens === void 0 ? void 0 : { usage: u, tokens };
}
function streamUsage(stream) {
  if (Array.isArray(stream)) for (let i = stream.length - 1; i >= 0; i--) {
    const b = obj(stream[i]), u = obj(b.chunk).usage ?? b.usage ?? obj(b.data).usage;
    const row = settlement(u);
    if (row) return row;
  }
}
function titleText(value) {
  if (typeof value !== "string") return;
  const clean = value.replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim();
  if (!clean) return;
  return Array.from(clean).slice(0, 120).join("");
}
async function summarize(lines, batches2, inherited, needTitle) {
  const charges = new Map(lines.map((line) => [line.seq, line]));
  let route2 = "unknown";
  const result = { units: 0, assumedModel: 0, assumedSplit: 0 };
  const price = (line, model, usage2) => {
    const e = equivalent(line, model, usage2);
    result.units += e.units;
    result.assumedModel += e.assumedModel;
    result.assumedSplit += e.assumedSplit;
  };
  for await (const events of batches2) for (const e of events) {
    const d = obj(e.data);
    if (e.type === "request/context") route2 = tariff(d.model);
    if (e.type === "request/header") {
      const proposed = obj(obj(d.header).config).model;
      if (proposed) route2 = tariff(proposed);
    }
    if (e.seq < inherited) continue;
    if (needTitle && e.type === "session/title") result.title = titleText(d.title);
    const line = charges.get(e.seq);
    if (!line || line.type !== e.type || line.time !== e.time) continue;
    const row = e.type === "assistant/attempt" ? streamUsage(d.stream) : settlement(d.usage) ?? (e.type === "assistant/message" ? streamUsage(d.stream) : void 0);
    if (!row || row.tokens !== line.tokens) continue;
    const direct = obj(obj(d.message).source).model ?? d.model;
    const model = direct ? tariff(direct) : route2;
    price(line, model, row.usage);
    charges.delete(e.seq);
  }
  if (lines.length && charges.size === lines.length) delete result.title;
  for (const line of charges.values()) price(line, "unknown");
  return result;
}
async function* batches(handle, stop) {
  const chunk = 256;
  for (let offset = 0; !stop(); offset += chunk) {
    const { events } = await handle.read(offset, chunk);
    if (offset && events.length && events[0].seq < offset) break;
    yield events;
    if (events.length !== chunk) break;
    await setImmediate();
  }
}
var AnnualPricing = class {
  amounts = /* @__PURE__ */ new Map();
  history;
  stopped;
  constructor(history, stopped = () => false) {
    this.history = history;
    this.stopped = stopped;
  }
  async read(year, lines) {
    const tasks = /* @__PURE__ */ new Map(), sessions = /* @__PURE__ */ new Map();
    let tokens = 0, assumedModel = 0, assumedSplit = 0, units = 0;
    for (const line of lines) {
      tokens += line.tokens;
      tasks.set(line.root, (tasks.get(line.root) ?? 0) + line.tokens);
      const list = sessions.get(line.session) ?? [];
      list.push(line);
      sessions.set(line.session, list);
    }
    const top = [...tasks].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3);
    const titles = /* @__PURE__ */ new Map();
    for (const [id3] of top) if (!sessions.has(id3)) sessions.set(id3, []);
    const rows = /* @__PURE__ */ new Map();
    if (this.history && sessions.size) {
      try {
        for (const row of await this.history.list()) {
          if (row.formatStatus !== "migration-required") rows.set(row.header.id, row.revision ?? "");
        }
      } catch {
      }
    }
    let last = performance.now();
    for (const [id3, group] of sessions) {
      if (this.stopped()) throw Error("Disposed");
      const needTitle = top.some(([root]) => id3 === root);
      const revision = rows.get(id3);
      const key = revision ? JSON.stringify([year, revision, group.length, group.at(-1)?.seq, group.reduce((a, x) => a + x.tokens, 0)]) : "";
      const prior = this.amounts.get(id3);
      let summary = !needTitle && key && prior?.key === key ? prior.summary : void 0;
      if (!summary && this.history && revision !== void 0) {
        try {
          const handle = await this.history.open(id3, "read");
          try {
            if (handle.header.id === id3) {
              summary = await summarize(group, batches(handle, this.stopped), handle.inheritedEventCount ?? 0, needTitle);
              if (key) {
                if (this.amounts.size >= 2048) this.amounts.delete(this.amounts.keys().next().value);
                this.amounts.set(id3, { key, summary: { ...summary, title: void 0 } });
              }
            }
          } finally {
            await handle.close();
          }
        } catch {
        }
      }
      summary ??= await summarize(group, [], 0, false);
      if (summary.title) titles.set(id3, summary.title);
      assumedSplit += summary.assumedSplit;
      assumedModel += summary.assumedModel;
      units += summary.units;
      if (performance.now() - last > 12) {
        await setImmediate();
        last = performance.now();
      }
    }
    return { year, tokens, yuan: units / 1e8, assumedModel, assumedSplit, tasks: top.map(([id3, tokens2]) => ({ tokens: tokens2, ...titles.has(id3) ? { title: titles.get(id3) } : {} })) };
  }
};

// src/sprite-source.ts
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
async function loadSprite(digest) {
  if (!/^[a-f0-9]{64}$/.test(digest)) throw Error("Bad sprite key");
  const data = await readFile(new URL("./sprites/" + digest + ".webp", import.meta.url));
  if (data.length > 3 * 1024 * 1024 || data.toString("ascii", 8, 12) !== "WEBP" || createHash("sha256").update(data).digest("hex") !== digest) throw Error("Invalid sprite");
  return { digest, webp: data.toString("base64") };
}

// src/collection.ts
import { z as z2 } from "zod";

// src/placements.ts
import { z } from "zod";

// src/shop-catalog.ts
var make = ([id3, name3, enName, price, slot, description, enDescription]) => ({ id: id3, name: name3, enName, price, slot, description, enDescription });
var heritage = [
  ["c1-kelp", "\u6447\u66F3\u6D77\u5E26", "Swaying kelp", 45, "west-grass", "\u6D45\u6E7E\u5DE6\u5CB8\u7684\u4E00\u7C07\u7FE1\u7FE0\u8272\u6D77\u5E26\u3002", "A ribbon of emerald kelp on the west bank."],
  ["c1-shell", "\u73CD\u73E0\u8D1D", "Pearl shell", 60, "west-sand", "\u5976\u767D\u8D1D\u58F3\u5B89\u5367\u5728\u897F\u4FA7\u6D45\u6C99\u4E0A\u3002", "An ivory shell nestled in the western sand."],
  ["c2-coral", "\u9E7F\u89D2\u73CA\u745A", "Staghorn coral", 340, "west-coral", "\u679D\u68A2\u67D3\u7740\u6D45\u7C89\u7684\u524D\u666F\u73CA\u745A\u3002", "Warm pink branches for the near reef."],
  ["c2-anemone", "\u6D77\u8475\u82B1\u56ED", "Anemone garden", 260, "anemone-bed", "\u9EC4\u7EFF\u8272\u89E6\u624B\u5728\u524D\u6392\u6C99\u53F0\u5C55\u5F00\u3002", "A tawny crown of tentacles on the near shelf."],
  ["c3-starfish", "\u6D77\u661F", "Tidepool star", 125, "star-bed", "\u6696\u6A59\u6D77\u661F\u4F0F\u5728\u7EC6\u6C99\u4E0A\u3002", "A warm orange star on the tidepool floor."],
  ["c4-lighthouse", "\u6D77\u5CB8\u706F\u5854", "Coastal lighthouse", 1650, "west-tower", "\u4E00\u675F\u5C0F\u5C0F\u7684\u822A\u6807\u5B88\u5728\u8FDC\u5CB8\u3002", "A tiny navigational light on the far bank."],
  ["c5-reef", "\u73CA\u745A\u7901", "Crooked reef", 750, "west-shelf", "\u5C42\u53E0\u7684\u77F3\u5EA7\u6258\u7740\u4E00\u4E1B\u5206\u679D\u3002", "A stepped coral islet on the midwater shelf."],
  ["c6-seafan", "\u7D2B\u8272\u6D77\u6247", "Violet sea fan", 940, "east-fan", "\u4E1C\u4FA7\u7901\u5761\u4E0A\u5C55\u5F00\u7684\u7D2B\u8272\u7EC6\u7F51\u3002", "A delicate violet lattice on the eastern slope."],
  ["c7-shipwreck", "\u6C89\u8239\u9057\u8FF9", "Shipwreck", 2850, "east-wreck", "\u6298\u65AD\u7684\u6845\u6746\u52FE\u51FA\u6C89\u8239\u8F6E\u5ED3\u3002", "A broken mast rising from a distant hull."],
  ["c8-vent", "\u6DF1\u6D77\u70ED\u6CC9", "Hydrothermal vent", 3750, "vent-bed", "\u9ED1\u8272\u77FF\u67F1\u6CBF\u6DF1\u6C34\u65AD\u5C42\u751F\u957F\u3002", "Dark mineral chimneys along a deepwater fault."],
  ["c9-observatory", "\u6D77\u5E95\u89C2\u6D4B\u7AD9", "Sea observatory", 5100, "central-station", "\u5DE1\u822A\u89C2\u6D4B\u5458\u7559\u4E0B\u7684\u5C0F\u5C0F\u5706\u9876\u3002", "A research dome overlooking the sandy channel."],
  ["c10-cowrie", "\u5B9D\u87BA", "Cowrie", 80, "cowrie-bed", "\u6591\u7EB9\u5B9D\u87BA\u6563\u843D\u5728\u6D45\u6C99\u8FB9\u3002", "A small patterned cowrie at the sand line."],
  ["c11-giantclam", "\u7817\u78F2", "Giant clam", 480, "clam-bed", "\u4E00\u62B9\u975B\u84DD\u6CBF\u7740\u539A\u91CD\u7684\u8D1D\u7F18\u5C55\u5F00\u3002", "A cobalt mantle nested in scalloped ivory."],
  ["c13-sanddollar", "\u6C99\u94B1", "Sand dollar", 100, "sanddollar-bed", "\u6D45\u6C99\u4E0A\u7684\u4E94\u74E3\u5C0F\u5C0F\u661F\u7EB9\u3002", "A five-petalled mark nestled in the shallows."],
  ["c13-amphora", "\u6C89\u9676\u53CC\u8033\u7F50", "Sunken amphora", 275, "east-pot", "\u8D6D\u7EA2\u8272\u9676\u7F50\u9759\u5367\u5728\u7901\u77F3\u65C1\u3002", "A terracotta trade jar at the edge of the reef."],
  ["c15-tubeworm", "\u70ED\u6CC9\u7BA1\u866B", "Vent tubeworms", 650, "worm-bed", "\u6BB7\u7EA2\u7684\u7FBD\u51A0\u4ECE\u767D\u8272\u7BA1\u58F3\u63A2\u51FA\u3002", "Red plumes emerge from pale carbonate tubes."],
  ["c15-blackcoral", "\u9ED1\u73CA\u745A", "Black coral", 1100, "east-coral", "\u5E7D\u6697\u7684\u5206\u679D\u5728\u9006\u5149\u4E2D\u663E\u51FA\u8F6E\u5ED3\u3002", "An intricate dark silhouette at the reef edge."]
];
var regular = [
  ["water-sunlit", "\u6674\u6F6E\u77F3\u9636", "Sunstep lagoon", 720, "waters", "\u9633\u5149\u64E6\u8FC7\u53E4\u8001\u77F3\u9636\uFF0C\u6620\u4EAE\u78A7\u7EFF\u6C34\u9053\u3002", "Filtered sunlight washes over a turquoise ruined quay."],
  ["water-moon", "\u6708\u4E0B\u85E4\u6E7E", "Wisteria moonbay", 3200, "waters", "\u85E4\u82B1\u843D\u8FDB\u6708\u84DD\u8272\u7684\u8FDC\u6E7E\u3002", "Wisteria and distant shrine gates beneath a blue moon."],
  ["water-ice", "\u6D6E\u51B0\u5CE1\u6E7E", "Glacial sound", 4900, "waters", "\u51B0\u76D6\u4E0B\u7684\u957F\u5149\u675F\u843D\u5728\u94F6\u8272\u6D77\u5E8A\u3002", "Ribbons of light reach the silver fjord floor."],
  ["water-harbour", "\u91D1\u8272\u6C89\u6E2F", "Amber harbour", 6800, "waters", "\u843D\u65E5\u7167\u8FDB\u53E4\u6E2F\u7684\u62F1\u5ECA\u6DF1\u5904\u3002", "Late light reaches the arcades of a sunken port."],
  ["basalt-arch", "\u7384\u6B66\u5CA9\u9CB8\u95E8", "Basalt arch", 1250, "east-arch", "\u9C7C\u7FA4\u53EF\u4EE5\u4ECE\u659C\u501A\u7684\u84DD\u9ED1\u77F3\u62F1\u524D\u540E\u6E38\u8FC7\u3002", "A weathered basalt arch rises from the eastern bank."],
  ["sandstone-stairs", "\u7425\u73C0\u9636\u7901", "Honeycomb terrace", 470, "west-shelf", "\u6696\u7802\u5CA9\u4E0A\u7684\u53F0\u5730\u4E00\u5C42\u5C42\u671D\u6C34\u9762\u5347\u9AD8\u3002", "Amber stone terraces climb toward the light."],
  ["violet-geode", "\u5807\u6676\u77F3\u7C07", "Violet geode", 650, "west-crystal", "\u8868\u9762\u900F\u4EAE\u7684\u7D2B\u6C34\u6676\u751F\u957F\u5728\u7901\u5E8A\u4E0A\u3002", "Amethyst points catch light from the surface."],
  ["ruined-columns", "\u6F6E\u6C50\u5ECA\u67F1", "Tidal colonnade", 1900, "east-arch", "\u4E24\u6839\u6B8B\u67F1\u5B88\u7740\u5DF2\u88AB\u6F6E\u6C34\u6DF9\u6CA1\u7684\u5ECA\u9053\u3002", "Two weathered marble columns mark an old passage."],
  ["table-coral", "\u665A\u6A31\u684C\u73CA\u745A", "Blossom tables", 740, "west-coral", "\u91CD\u53E0\u7684\u7C89\u8272\u73CA\u745A\u76D8\u5728\u6D45\u6C34\u4E2D\u8212\u5C55\u3002", "Overlapping pink coral tables unfold in the shallows."],
  ["driftwood", "\u767D\u9732\u6C89\u6728", "Pearlwood root", 210, "west-grass", "\u6F02\u767D\u6728\u7EB9\u95F4\u957F\u7740\u7FE0\u7EFF\u65B0\u53F6\u3002", "Fresh green growth on an old bleached root."],
  ["vase-sponges", "\u9752\u74F7\u74F6\u6D77\u7EF5", "Celadon sponges", 235, "east-fan", "\u9752\u74F7\u8272\u74F6\u53E3\u9AD8\u4F4E\u9519\u843D\u3002", "Blue-green vase sponges of uneven heights."],
  ["pearl-throne", "\u6D41\u5149\u73E0\u5EA7", "Iridescent pearl", 1480, "clam-bed", "\u8D1D\u5507\u95F4\u6620\u7740\u4E00\u9897\u91D1\u8272\u73CD\u73E0\u3002", "A gold pearl in a glassy teal shell."],
  ["diving-helm", "\u65E7\u6F5C\u6C34\u76D4", "Copper diving helm", 520, "east-pot", "\u9EC4\u94DC\u9762\u7A97\u4E0A\u7559\u4E0B\u65E7\u822A\u884C\u7684\u75D5\u8FF9\u3002", "A brass diver\u2019s faceplate from an old expedition."],
  ["mini-sub", "\u9EC4\u96C0\u6F5C\u822A\u8247", "Canary submersible", 2650, "central-station", "\u5706\u5F62\u84DD\u8237\u7A97\u7167\u4EAE\u4E86\u4E00\u8247\u5FAE\u578B\u82B1\u56ED\u3002", "A miniature garden inside a yellow research sub."],
  ["astrolabe", "\u9EC4\u94DC\u661F\u76D8", "Brass astrolabe", 1920, "west-tower", "\u7EFF\u9508\u548C\u91D1\u8272\u523B\u5EA6\u4EA4\u6620\u7684\u89C2\u661F\u4EEA\u3002", "An orbital instrument with patinated brass rings."],
  ["pearl-chest", "\u6F6E\u6C50\u73E0\u5323", "Tidekeeper chest", 1670, "east-cache", "\u534A\u5F00\u7684\u5B9D\u5323\u6F0F\u51FA\u73CD\u73E0\u7684\u767D\u5149\u3002", "A partially open sea chest brimming with pearls."],
  ["sea-dome", "\u7A79\u9876\u6E29\u5BA4", "Glass conservatory", 5700, "central-station", "\u5F27\u5F62\u73BB\u7483\u56F4\u4F4F\u5FAE\u578B\u82B1\u5703\uFF0C\u9EC4\u94DC\u7BA1\u5411\u4E24\u8FB9\u4F38\u5C55\u3002", "A brass-framed conservatory with coral under glass."],
  ["blue-torii", "\u9752\u74E6\u6F6E\u95E8", "Blue-tile tide gate", 3160, "east-arch", "\u6731\u6F06\u95E8\u67F1\u5728\u8FDC\u7901\u6295\u4E0B\u9634\u5F71\u3002", "Vermilion pillars and a tiled roof against the distant reef."],
  ["sea-lily", "\u9EC4\u660F\u6D77\u767E\u5408", "Dusk feather meadow", 390, "east-fan", "\u7EC6\u5BC6\u7684\u91D1\u8272\u7FBD\u679D\u5C42\u5C42\u5C55\u5F00\u3002", "Fine amber feathers on the bank."],
  ["tube-sponge", "\u7D2B\u7BA1\u82B1\u56ED", "Violet tube garden", 320, "worm-bed", "\u6DF1\u7D2B\u7BA1\u53E3\u5728\u8FD1\u5CB8\u5F62\u6210\u4E00\u9053\u4F4E\u7BF1\u3002", "A low thicket of violet tubes."],
  ["rose-boulder", "\u73AB\u7470\u8111\u7EB9\u77F3", "Rose maze coral", 805, "west-crystal", "\u6696\u7C89\u8272\u7684\u66F2\u7EB9\u6CBF\u5706\u7901\u76D8\u7ED5\u3002", "Rosy labyrinths wind around a dome of coral."],
  ["coral-lace", "\u971C\u767D\u857E\u4E1D\u7901", "Ivory lace coral", 690, "east-coral", "\u7EC6\u767D\u679D\u4ECE\u7901\u4E0A\u4F38\u51FA\uFF0C\u758F\u5BC6\u5982\u857E\u4E1D\u3002", "A finely branching lattice of pale coral."],
  ["obsidian-spires", "\u9ED1\u6F6E\u5C16\u5CF0", "Obsidian spires", 1690, "east-arch", "\u7EC6\u957F\u77F3\u810A\u5207\u5F00\u8FDC\u5904\u7684\u9752\u8272\u6C34\u5149\u3002", "Dark angular spires break a distant shaft of light."],
  ["sand-ripple-rock", "\u6F6E\u7EB9\u978D\u77F3", "Current-carved saddle", 185, "west-shelf", "\u5C42\u5C42\u6F6E\u7EB9\u7559\u5728\u6D45\u91D1\u8272\u5CA9\u810A\u4E0A\u3002", "Water-worn folds in a low ridge of gold stone."],
  ["stair-ruin", "\u788E\u6D6A\u9636\u68AF", "Broken arcade", 2160, "east-wreck", "\u8986\u6709\u6C34\u8349\u7684\u5C0F\u77F3\u9636\u901A\u5411\u534A\u622A\u62F1\u5ECA\u3002", "A sunken staircase leading to a mossy arcade."],
  ["fan-sculpture", "\u767D\u74F7\u9CB8\u5C3E", "Porcelain flukes", 1300, "central-station", "\u767D\u91C9\u9CB8\u5C3E\u7ACB\u5728\u975B\u9752\u642A\u74F7\u5E95\u5EA7\u4E0A\u3002", "Porcelain flukes on a blue enamel plinth."],
  ["little-anchor", "\u9752\u9508\u5C0F\u951A", "Patina anchor", 50, "east-cache", "\u65E7\u8239\u951A\u7559\u5728\u7F38\u5E95\u7684\u767D\u6C99\u4E0A\u3002", "An iron anchor resting on chalky sand."],
  ["coral-bonsai", "\u6F6E\u7EA2\u7901\u76C6", "Reef bonsai", 1050, "west-coral", "\u7EC6\u7EA2\u73CA\u745A\u5728\u6D45\u76D8\u4E2D\u8212\u5F00\u6A2A\u679D\u3002", "Vermilion branches in a low ceramic dish."]
];
var festivals = [
  ["spring-lamp", "\u8FCE\u6625\u7EE3\u706F", "Spring lantern", 980, "festival-west", "\u7EE3\u82B1\u706F\u7F69\u4E0E\u7EA2\u7A57\u7167\u4EAE\u4E86\u56DE\u5BB6\u7684\u8DEF\u3002", "An embroidered red lantern with silk tassels."],
  ["moon-rabbit", "\u7389\u5154\u671B\u6F6E", "Moon rabbit", 2200, "festival-east", "\u91D1\u8272\u6708\u76D8\u65C1\uFF0C\u4E00\u53EA\u5C0F\u5154\u5750\u770B\u6F6E\u751F\u3002", "A white rabbit beside a golden harvest moon."],
  ["dragon-boat", "\u7ADE\u6E21\u9752\u9F99\u821F", "Jade dragon boat", 1750, "east-wreck", "\u78A7\u7EFF\u9F99\u9996\u548C\u6210\u6392\u6728\u6868\u505C\u6CCA\u5728\u8FDC\u6E7E\u3002", "A jade dragon prow and rows of scarlet paddles."],
  ["blossom-bridge", "\u4E03\u5915\u82B1\u95E8", "Magpie blossom arch", 1900, "east-arch", "\u7C89\u8272\u82B1\u679D\u52FE\u5728\u4E24\u4FA7\u77F3\u62F1\u4E4B\u95F4\u3002", "Pink blossoms meet over a narrow rocky arch."],
  ["pumpkin-beacon", "\u5357\u74DC\u591C\u822A\u706F", "Pumpkin beacon", 1650, "festival-west", "\u6696\u706F\u85CF\u5728\u6234\u5C16\u5E3D\u7684\u5357\u74DC\u5C0F\u5C4B\u91CC\u3002", "A festival beacon beneath a crooked witch hat."],
  ["kelp-tree", "\u661F\u9876\u6D77\u6749", "Star-topped sea fir", 2450, "festival-east", "\u6D77\u85FB\u6811\u4E0A\u6302\u7740\u73CA\u745A\u8272\u7684\u5C0F\u7403\u3002", "A kelp fir decorated with coral beads and a star."],
  ["heart-letter", "\u5FC3\u6D77\u74F6\u4E66", "Sweetheart letter", 950, "east-cache", "\u7D2B\u8272\u5FC3\u5F62\u73BB\u7483\u74F6\u5C01\u5B58\u7740\u6D77\u4E0A\u7684\u6765\u4FE1\u3002", "A sealed letter in violet heart-shaped glass."],
  ["ocean-globe", "\u5B88\u84DD\u6D77\u4EEA", "Ocean atlas globe", 2700, "trophy", "\u84DD\u767D\u5FAE\u7F29\u6D77\u6D0B\u88AB\u73AF\u7ED5\u5728\u9EC4\u94DC\u652F\u67B6\u4E2D\u3002", "An ocean-blue globe held in a maritime brass ring."],
  ["lotus-lamp", "\u83B2\u706B\u6CB3\u706F", "Lotus waterlight", 1200, "sanddollar-bed", "\u9752\u82B1\u76CF\u91CC\u76DB\u7740\u4E00\u6735\u6696\u8272\u706F\u83B2\u3002", "A luminous lotus in a blue porcelain basin."]
];
var festivalBadges = ["spring", "mid-autumn", "dragon-boat", "qixi", "halloween", "christmas", "valentine", "oceans-day", "ghost-festival"];
var starTideFestivals = [
  ["spring", ["coral-lion-2027", "\u73CA\u745A\u9192\u72EE", "Coral lion dancer", 1480, "festival-west", "\u6731\u7802\u73CA\u745A\u96D5\u6210\u9192\u72EE\uFF0C\u989D\u524D\u7684\u73CD\u73E0\u6620\u7740\u91D1\u8272\u5377\u7709\u3002", "A cinnabar coral lion gazes out beneath gilded brows and a pearl."]],
  ["valentine", ["seahorse-duet-2027", "\u53CC\u6816\u74F7\u6D77\u9A6C", "Porcelain seahorse duet", 1120, "east-cache", "\u4E00\u7C89\u4E00\u767D\u7684\u74F7\u6D77\u9A6C\u5728\u7D2B\u8D1D\u5EA7\u4E0A\u76F8\u4F9D\uFF0C\u9888\u95F4\u7559\u51FA\u4E00\u9897\u5FC3\u3002", "A rose and an ivory seahorse form a heart above a violet shell."]],
  ["dragon-boat", ["jade-dragon-drum-2027", "\u9752\u9F99\u542C\u6F6E\u9F13", "Jade dragon tide drum", 1840, "east-wreck", "\u7FE0\u9CDE\u7ED5\u8FC7\u6731\u7EA2\u9F13\u8EAB\uFF0C\u4E00\u5BF9\u9F13\u69CC\u9759\u5019\u6DA8\u6F6E\u3002", "A jade dragon coils around a scarlet drum beside a pair of beaters."]],
  ["oceans-day", ["blue-survey-buoy-2027", "\u5B88\u84DD\u6D4B\u6D77\u6D6E\u6807", "Bluewater survey buoy", 2650, "central-station", "\u9752\u84DD\u8272\u6D4B\u6D77\u8231\u6D6E\u5728\u5976\u767D\u6551\u751F\u5708\u4E0A\uFF0C\u9EC4\u94DC\u5929\u7EBF\u671D\u5411\u6C34\u9762\u3002", "A teal survey chamber and brass antenna ride an ivory float ring."]],
  ["qixi", ["milky-way-loom-2027", "\u7EC7\u661F\u6F6E\u673A", "Starlight loom", 2100, "west-shelf", "\u91D1\u68AD\u7A7F\u8FC7\u975B\u9752\u7ECF\u7EBF\uFF0C\u4E00\u6761\u7EC7\u5230\u534A\u9014\u7684\u94F6\u6CB3\u5782\u843D\u5230\u7901\u53F0\u3002", "A golden shuttle draws a river of starlight through indigo warp."]],
  ["ghost-festival", ["paper-boat-lantern-2027", "\u6E21\u661F\u7EB8\u706F\u821F", "Paper lantern skiff", 1350, "east-pot", "\u7FE1\u7FE0\u8272\u7EB8\u821F\u6258\u7740\u674F\u9EC4\u706F\u706B\uFF0C\u8239\u5934\u6298\u51FA\u83B2\u74E3\u3002", "A folded jade paper skiff cradles a warm votive lantern."]],
  ["mid-autumn", ["crescent-pavilion-2027", "\u6708\u7259\u542C\u6F6E\u4EAD", "Crescent tide pavilion", 2850, "east-arch", "\u91D1\u8272\u6708\u7259\u4ECE\u9752\u74E6\u4EAD\u540E\u5347\u8D77\uFF0C\u77F3\u9636\u6B62\u4E8E\u6D45\u6C99\u3002", "A gilded crescent rises behind a jade-roofed pavilion."]],
  ["halloween", ["hermit-jack-2027", "\u5BC4\u5C45\u87F9\u7684\u5357\u74DC\u5C4B", "Hermit jack-o\u2019-lantern", 1720, "clam-bed", "\u6A58\u7EA2\u5C0F\u87F9\u80CC\u7740\u4EAE\u706F\u7684\u5357\u74DC\u58F3\uFF0C\u6084\u6084\u63A2\u51FA\u4E00\u5BF9\u87AF\u3002", "A russet hermit peeks from a glowing pumpkin shell."]],
  ["christmas", ["snow-whale-globe-2027", "\u96EA\u9CB8\u6C34\u6676\u7403", "Snow-whale globe", 2480, "festival-east", "\u73BB\u7483\u7403\u4E2D\u98D8\u7740\u96EA\uFF0C\u4E00\u53EA\u7CFB\u7EA2\u56F4\u5DFE\u7684\u5C0F\u9CB8\u5B88\u5728\u677E\u6811\u65C1\u3002", "A red-scarfed whale and a tiny fir share a snowy glass globe."]]
];
var annual = [
  ["whale-cup-2026", "\u542F\u822A\u9CB8\u676F \xB7 2026", "First voyage cup \xB7 2026", 3900, "trophy", "\u8D64\u91D1\u8DC3\u9CB8\u7EAA\u5FF5\u9CB8\u8FF9\u7684\u542F\u822A\u5E74\u3002", "A gold-trimmed whale marks the inaugural season."],
  ["starmap-2026", "\u5E74\u8F6E\u661F\u56FE \xB7 2026", "First star chart \xB7 2026", 9600, "west-crystal", "\u7B2C\u4E00\u5E74\u822A\u56FE\u88AB\u9576\u5165\u9ED1\u66DC\u5CA9\u4E2D\u3002", "The first annual voyage chart set in obsidian."],
  ["orrery-2027", "\u73AF\u661F\u4EEA \xB7 2027", "Tidal orrery \xB7 2027", 6800, "trophy", "\u94DC\u7EFF\u4E0E\u7425\u73C0\u8272\u7684\u5C0F\u884C\u661F\u6CBF\u4E09\u91CD\u9EC4\u94DC\u8F68\u9053\u6392\u5217\u3002", "Tiny patinated planets trace three brass orbits around a model sun."],
  ["voyager-sextant-2027", "\u671B\u661F\u516D\u5206\u4EEA \xB7 2027", "Voyager\u2019s sextant \xB7 2027", 4200, "west-coral", "\u6253\u5F00\u84DD\u7ED2\u5BFC\u822A\u5323\uFF0C\u7425\u73C0\u523B\u5EA6\u548C\u94B4\u84DD\u5C0F\u955C\u6B63\u6307\u5411\u661F\u4F4D\u3002", "An engraved brass sextant rests in an open navy velvet case."],
  ["horn-beacon-2027", "\u661F\u89D2\u706F\u5854 \xB7 2027", "Hornlight beacon \xB7 2027", 9400, "west-tower", "\u7425\u73C0\u706F\u5BA4\u9AD8\u8FC7\u975B\u9752\u5854\u8EAB\uFF0C\u76D8\u89D2\u5F62\u94DC\u9970\u6536\u4F4F\u6700\u540E\u4E00\u675F\u661F\u5149\u3002", "A horned brass finial crowns the amber lamp of an indigo tower."]
];
var SHOP_ITEMS = [
  ...heritage.map((row) => ({ ...make(row), category: "regular", legacyChapterId: row[0].split("-")[0] })),
  ...regular.map((row) => ({ ...make(row), category: "regular" })),
  ...festivals.map((row, i) => ({ ...make(row), category: "festival", badgeId: "festival." + festivalBadges[i] + ".2026" })),
  ...annual.map((row) => {
    const year = row[0].slice(-4);
    return { ...make(row), category: "yearly", startsOn: year + "-01-01", endsOn: year + "-12-31" };
  }),
  ...starTideFestivals.map(([festival, row]) => ({ ...make(row), category: "festival", badgeId: "festival." + festival + ".2027" }))
];
var legacyShopPrices = {
  "c1-kelp": 18,
  "c1-shell": 24,
  "c2-coral": 68,
  "c2-anemone": 55,
  "c3-starfish": 35,
  "c4-lighthouse": 180,
  "c5-reef": 120,
  "c6-seafan": 120,
  "c7-shipwreck": 320,
  "c8-vent": 380,
  "c9-observatory": 480,
  "c10-cowrie": 28,
  "c11-giantclam": 90,
  "c13-sanddollar": 32,
  "c13-amphora": 65,
  "c15-tubeworm": 105,
  "c15-blackcoral": 130,
  "water-sunlit": 36,
  "water-moon": 360,
  "water-ice": 420,
  "water-harbour": 520,
  "basalt-arch": 95,
  "sandstone-stairs": 70,
  "violet-geode": 78,
  "ruined-columns": 145,
  "table-coral": 105,
  "driftwood": 36,
  "vase-sponges": 42,
  "pearl-throne": 125,
  "diving-helm": 95,
  "mini-sub": 260,
  "astrolabe": 210,
  "pearl-chest": 180,
  "sea-dome": 560,
  "blue-torii": 340,
  "sea-lily": 68,
  "tube-sponge": 48,
  "rose-boulder": 115,
  "coral-lace": 98,
  "obsidian-spires": 185,
  "sand-ripple-rock": 29,
  "stair-ruin": 220,
  "fan-sculpture": 150,
  "little-anchor": 22,
  "coral-bonsai": 125,
  "spring-lamp": 180,
  "moon-rabbit": 245,
  "dragon-boat": 210,
  "blossom-bridge": 225,
  "pumpkin-beacon": 185,
  "kelp-tree": 235,
  "heart-letter": 155,
  "ocean-globe": 245,
  "lotus-lamp": 160,
  "whale-cup-2026": 280,
  "starmap-2026": 600,
  "orrery-2027": 420
};
function isInSeason(item, day, activeDates) {
  if (item.startsOn && day < item.startsOn) return false;
  if (!item.endsOn || day <= item.endsOn) return true;
  return item.category === "yearly" && activeDates.some((date) => date.slice(0, 4) === item.endsOn.slice(0, 4));
}

// src/placements.ts
var ids = new Set(SHOP_ITEMS.filter((item) => item.slot !== "waters").map((item) => item.id));
var weatherMode = z.enum(["auto", "clear", "overcast", "rain", "snow", "aurora", "meteor", "plankton", "bloom", "whales", "off"]);
var placements = z.array(z.strictObject({
  id: z.string().max(80).refine((id3) => ids.has(id3)),
  x: z.number().min(0).max(1),
  foot: z.number().min(0.25).max(1),
  layer: z.enum(["far", "mid", "near"]),
  scale: z.number().min(0.65).max(1.55),
  flip: z.boolean()
})).max(ids.size).refine((entries) => new Set(entries.map((e) => e.id)).size === entries.length);

// src/marine-fish.json
var marine_fish_default = [
  { chapter: "c1", kind: "skunkclown", name: "\u7C89\u8272\u81ED\u9F2C\u5C0F\u4E11\u9C7C", en: "Pink skunk clownfish", form: "clown", mark: "crest", colors: ["e79492", "f8eac2", "a9566e"], note: "\u6D45\u7C89\u8272\u7684\u5934\u80CC\u6709\u4E00\u9053\u7EC6\u767D\u7EBF\uFF0C\u9CC3\u76D6\u540E\u8FD8\u56F4\u7740\u4E00\u5F2F\u767D\u5E26\u3002", noteEn: "A narrow white stripe follows the pink crown and another curls behind the gill." },
  { chapter: "c1", kind: "citrongoby", name: "\u67E0\u6AAC\u73CA\u745A\u867E\u864E", en: "Citron coral goby", form: "goby", mark: "cheek", colors: ["edcb51", "87cfc7", "ba814a"], note: "\u67E0\u6AAC\u9EC4\u8272\u5C0F\u9C7C\u4F0F\u5728\u7901\u4E0A\uFF0C\u8138\u988A\u5904\u6709\u7EC6\u7EC6\u7684\u84DD\u7EBF\u3002", noteEn: "Watch for thin blue cheek lines across the lemon-yellow face." },
  { chapter: "c1", kind: "yellowtang", name: "\u9EC4\u91D1\u9AD8\u9CCD\u523A\u5C3E\u9C7C", en: "Yellow tang", form: "tang", mark: "solid", colors: ["f2c33e", "fff2a3", "bd8845"], note: "\u8EAB\u4F53\u50CF\u4E00\u7247\u9EC4\u53F6\uFF0C\u5C3E\u67C4\u4E24\u4FA7\u5404\u6709\u4E00\u6BB5\u767D\u8272\u5C0F\u523A\u3002", noteEn: "A white spine marks each side of the stalk behind the yellow leaf-shaped body." },
  { chapter: "c1", kind: "bicolourblenny", name: "\u53CC\u8272\u9CDA", en: "Bicolor blenny", form: "blenny", mark: "half", colors: ["685a81", "eaa059", "caa48c"], note: "\u7070\u7D2B\u8272\u524D\u8EAB\u8FDE\u7740\u6A58\u9EC4\u8272\u540E\u8EAB\uFF0C\u773C\u4E0A\u6709\u4E00\u5BF9\u77ED\u987B\u3002", noteEn: "The slate forebody turns orange behind the middle and short cirri sit above the eyes." },
  { chapter: "c1", kind: "peacockwrasse", name: "\u5B54\u96C0\u9526\u9C7C", en: "Ornate wrasse", form: "wrasse", mark: "bars", colors: ["62b4aa", "e59b6e", "486c97"], note: "\u6A59\u7EA2\u548C\u84DD\u7EFF\u7684\u7EC6\u5E26\u5728\u8138\u988A\u76F8\u4EA4\uFF0C\u4F53\u4FA7\u6709\u663E\u773C\u7684\u5BBD\u8272\u5E26\u3002", noteEn: "Orange and turquoise cheek lines meet the broader bands along the flank." },
  { chapter: "c1", kind: "bluestripedfangblenny", name: "\u84DD\u7EBF\u76FE\u9F7F\u9CDA", en: "Bluestriped fangblenny", form: "blenny", mark: "line", colors: ["5f789c", "86e2e3", "e3ba60"], note: "\u4E00\u9053\u9752\u84DD\u8272\u4EAE\u7EBF\u4ECE\u773C\u775B\u76F4\u8FBE\u7EC6\u5C3E\uFF0C\u63A0\u8FC7\u5CA9\u7F1D\u65F6\u5C24\u5176\u663E\u773C\u3002", noteEn: "A bright blue lateral stripe runs from the eye nearly to the narrow tail." },
  { chapter: "c16", kind: "blackcapbasslet", name: "\u9ED1\u5E3D\u62DF\u96C0\u9CB7", en: "Blackcap basslet", form: "bass", mark: "cap", colors: ["a56bbb", "453a62", "e399c9"], note: "\u7D2B\u8272\u5C0F\u9C7C\u7684\u989D\u5934\u5230\u80CC\u9CCD\u524D\u7F18\u6709\u4E00\u9876\u6DF1\u8272\u7684\u5E3D\u5B50\u3002", noteEn: "A dark cap follows the forehead above a lilac body." },
  { chapter: "c16", kind: "purplefirefish", name: "\u7D2B\u96F7\u8FBE\u9C7C", en: "Purple firefish", form: "dart", mark: "fade", colors: ["eddbb8", "9b77bc", "ce7268"], note: "\u5976\u767D\u8272\u7684\u8EAB\u540E\u6E10\u53D8\u51FA\u7D2B\u7EA2\u8272\uFF0C\u7B2C\u4E00\u80CC\u9CCD\u50CF\u4E00\u9762\u5C0F\u65D7\u3002", noteEn: "A cream flank fades into purple and red underneath a raised dorsal flag." },
  { chapter: "c16", kind: "redheadgoby", name: "\u7EA2\u5934\u867E\u864E\u9C7C", en: "Redhead goby", form: "goby", mark: "head", colors: ["d0b388", "da7357", "f1d785"], note: "\u5C0F\u5DE7\u7684\u534A\u900F\u660E\u8EAB\u4F53\u524D\uFF0C\u6709\u4E00\u4E2A\u9192\u76EE\u7684\u9508\u7EA2\u8272\u5934\u90E8\u3002", noteEn: "A rust-red head sits ahead of a pale, almost translucent body." },
  { chapter: "c16", kind: "chalkbass", name: "\u84DD\u7EB9\u7C89\u7B14\u9C88", en: "Chalk bass", form: "bass", mark: "bars", colors: ["bb8a87", "71b8c1", "f0c69b"], note: "\u6CBF\u7C89\u8910\u8272\u80CC\u90E8\u6392\u5217\u7740\u65AD\u7EED\u7684\u84DD\u8272\u6A2A\u6591\u3002", noteEn: "Short blue bars step along the warm rose-brown back." },
  { chapter: "c10", kind: "orangefinclown", name: "\u6A59\u9CCD\u5C0F\u4E11\u9C7C", en: "Orange-fin anemonefish", form: "clown", mark: "saddles", colors: ["b77946", "ecdbaf", "684d58"], note: "\u4EAE\u6A58\u8272\u5C3E\u9CCD\u5728\u6DF1\u8272\u5375\u5706\u4F53\u540E\u6446\u52A8\uFF0C\u4E24\u6761\u6D45\u5E26\u8F83\u5BBD\u3002", noteEn: "Two light saddle bands cross a dark oval trunk in front of bright orange fins." },
  { chapter: "c10", kind: "rainbowgoby", name: "\u5F69\u8679\u4F8F\u867E\u864E", en: "Rainbow pygmy goby", form: "goby", mark: "bars", colors: ["e99863", "b66b91", "d1e89c"], note: "\u900F\u660E\u5C0F\u9CCD\u5728\u7901\u9762\u4E0A\u65B9\u6491\u5F00\uFF0C\u4F53\u4FA7\u4EA4\u66FF\u51FA\u73B0\u7EC6\u5C0F\u8272\u5E26\u3002", noteEn: "Tiny clear fins brace the alternating bands of the flank against the reef." },
  { chapter: "c10", kind: "stripedtriplefin", name: "\u6761\u7EB9\u4E09\u9CCD\u9CDA", en: "Striped triplefin", form: "blenny", mark: "bars", colors: ["aeb48c", "6c707d", "dfaa65"], note: "\u770B\u80CC\u7EBF\u53EF\u4EE5\u627E\u5230\u5206\u5F00\u7684\u4E09\u6BB5\u80CC\u9CCD\uFF0C\u9CCD\u4E0B\u662F\u4EA4\u66FF\u7684\u5BBD\u6591\u3002", noteEn: "Three separate dorsal fins sit above a series of broken flank bars." },
  { chapter: "c10", kind: "bluespotjawfish", name: "\u84DD\u70B9\u540E\u988C\u9C7C", en: "Bluespotted jawfish", form: "goby", mark: "spots", colors: ["b98958", "86d7dc", "e6bc7e"], note: "\u9614\u53E3\u4E0A\u65B9\u7684\u773C\u775B\u5F88\u5927\uFF0C\u8910\u91D1\u8272\u8EAB\u4E0A\u6563\u7740\u8BB8\u591A\u84DD\u70B9\u3002", noteEn: "Large eyes stand over a broad mouth and electric blue spots on a bronze body." },
  { chapter: "c10", kind: "flametailblenny", name: "\u706B\u5C3E\u9CDA", en: "Flame-tail blenny", form: "blenny", mark: "half", colors: ["667f94", "e8a752", "b7cbc5"], note: "\u5934\u90E8\u7070\u84DD\uFF0C\u5C3E\u6BB5\u50CF\u8638\u8FC7\u6A59\u9EC4\u8272\u989C\u6599\u4E00\u6837\u9C9C\u4EAE\u3002", noteEn: "The dusky blue body ends in a sharply contrasting flame-orange tail." },
  { chapter: "c2", kind: "copperband", name: "\u94DC\u5E26\u5599\u8776\u9C7C", en: "Copperband butterflyfish", form: "beak", mark: "bars", colors: ["ead9ae", "d08b52", "564f63"], note: "\u957F\u7BA1\u72B6\u543B\u4F38\u5411\u77F3\u7F1D\uFF0C\u94DC\u6A58\u8272\u7AD6\u5E26\u548C\u80CC\u90E8\u5047\u773C\u5F88\u9192\u76EE\u3002", noteEn: "The tubular snout probes cracks below copper bars and a false dorsal eyespot." },
  { chapter: "c2", kind: "moorishidol", name: "\u9570\u9C7C", en: "Moorish idol", form: "banner", mark: "saddles", colors: ["e9d99f", "44465b", "d5a745"], note: "\u9AD8\u80CC\u9CCD\u5411\u540E\u62D6\u51FA\u957F\u957F\u767D\u4E1D\uFF0C\u660E\u6697\u76F8\u95F4\u7684\u5BBD\u5E26\u6A2A\u8FC7\u5934\u548C\u8EAF\u5E72\u3002", noteEn: "A white dorsal streamer trails above contrasting black, pale and yellow body bands." },
  { chapter: "c2", kind: "regalangel", name: "\u738B\u540E\u795E\u4ED9\u9C7C", en: "Regal angelfish", form: "angel", mark: "bars", colors: ["ecaf58", "849bbb", "474f81"], note: "\u4E73\u767D\u4E0E\u6D45\u84DD\u8272\u7EC6\u5E26\u5E76\u5217\uFF0C\u6CBF\u91D1\u9EC4\u8272\u4FA7\u8EAB\u4E00\u6761\u6761\u5F2F\u4E0B\u3002", noteEn: "Pale blue and white stripes bend down across the golden-orange flank." },
  { chapter: "c2", kind: "longnosebutterfly", name: "\u957F\u543B\u9EC4\u8272\u8776\u9C7C", en: "Longnose butterflyfish", form: "beak", mark: "mask", colors: ["e5be52", "434458", "f1e3b4"], note: "\u4E0A\u534A\u5F20\u8138\u8FD1\u9ED1\u8272\uFF0C\u4E0B\u988C\u767D\uFF0C\u7EC6\u957F\u543B\u7AEF\u4F38\u5728\u9EC4\u8EAB\u524D\u65B9\u3002", noteEn: "A long pale snout projects ahead of a yellow body and a dark upper face." },
  { chapter: "c2", kind: "powderbluetang", name: "\u7C89\u84DD\u523A\u5C3E\u9C7C", en: "Powder-blue tang", form: "tang", mark: "mask", colors: ["80adcd", "474863", "e8cb62"], note: "\u84DD\u8EAB\u4E0A\u65B9\u662F\u4E00\u9053\u91D1\u9EC4\u80CC\u9CCD\uFF0C\u6DF1\u8272\u8138\u4E0E\u767D\u8272\u5589\u90E8\u76F8\u63A5\u3002", noteEn: "A yellow dorsal ridge crowns a powder-blue flank behind the dark face and white throat." },
  { chapter: "c2", kind: "moonwrasse", name: "\u6708\u4EAE\u9526\u9C7C", en: "Moon wrasse", form: "wrasse", mark: "maze", colors: ["61aeab", "d684a0", "688cbd"], note: "\u84DD\u7EFF\u8272\u9762\u988A\u4E0A\u7ED5\u7740\u73AB\u7EA2\u7EC6\u7EB9\uFF0C\u6708\u7259\u5F62\u5C3E\u9CCD\u5939\u7740\u4EAE\u9EC4\u3002", noteEn: "Magenta cheek lines curl across a turquoise head before a pale crescent tail." },
  { chapter: "c17", kind: "draculagoby", name: "\u5438\u8840\u9B3C\u867E\u864E", en: "Dracula shrimp goby", form: "goby", mark: "bars", colors: ["eee0bb", "a86f64", "825973"], note: "\u767D\u8272\u957F\u8EAB\u4E0A\u6A2A\u5217\u7740\u7A84\u7EA2\u5E26\uFF0C\u7B2C\u4E00\u80CC\u9CCD\u633A\u7ACB\u3002", noteEn: "Narrow wine-red bars cross an ivory flank beneath an upright first dorsal." },
  { chapter: "c17", kind: "blackrayshrimpgoby", name: "\u9ED1\u9CCD\u4E1D\u867E\u864E", en: "Blackray shrimp goby", form: "goby", mark: "saddles", colors: ["dfc59a", "c17762", "514d69"], note: "\u5BBD\u6A59\u5E26\u4E4B\u95F4\u7559\u7740\u767D\u5E95\uFF0C\u7B2C\u4E00\u80CC\u9CCD\u662F\u6700\u6DF1\u7684\u58A8\u8272\u3002", noteEn: "Broad orange saddles leave white gaps under a dark first dorsal ray." },
  { chapter: "c17", kind: "flamehawk", name: "\u706B\u7130\u9E70\u9C7C", en: "Flame hawkfish", form: "blenny", mark: "crest", colors: ["dc745d", "573d54", "eaa46f"], note: "\u7EA2\u8272\u8EAB\u4F53\u80CC\u7EBF\u4E0A\u6709\u4E00\u6761\u4E4C\u9ED1\u6761\u5E26\uFF0C\u80F8\u9CCD\u50CF\u5C0F\u811A\u822C\u652F\u7740\u5CA9\u77F3\u3002", noteEn: "A black dorsal stripe follows a red body held off the rock by its strong pectorals." },
  { chapter: "c17", kind: "harlequintusk", name: "\u4E03\u5F69\u732A\u9F7F\u9C7C", en: "Harlequin tuskfish", form: "wrasse", mark: "bars", colors: ["d78c59", "95c7c1", "647aa5"], note: "\u6A58\u8272\u7C97\u6761\u9576\u6709\u84DD\u8FB9\uFF0C\u5706\u539A\u7684\u5934\u90E8\u5E26\u84DD\u8272\u5507\u7EBF\u3002", noteEn: "Blue edging sharpens orange bars and traces the lip on the rounded head." },
  { chapter: "c11", kind: "emperorangel", name: "\u7687\u5E1D\u795E\u4ED9\u9C7C", en: "Emperor angelfish", form: "angel", mark: "lines", colors: ["647da9", "e8ca61", "424865"], note: "\u9EC4\u7EBF\u6CBF\u84DD\u8272\u4F53\u4FA7\u7EB5\u8D70\uFF0C\u773C\u90E8\u4E00\u6761\u6DF1\u8272\u9762\u7F69\u5F88\u9192\u76EE\u3002", noteEn: "Fine yellow lines run lengthwise along a blue body with a dark eye mask." },
  { chapter: "c11", kind: "queenangel", name: "\u5973\u738B\u795E\u4ED9\u9C7C", en: "Queen angelfish", form: "angel", mark: "crown", colors: ["65aaa0", "edd17a", "6188b3"], note: "\u989D\u9876\u6709\u84DD\u8FB9\u7684\u51A0\u6591\uFF0C\u5C3E\u9CCD\u91D1\u9EC4\uFF0C\u9CCD\u7F18\u53D1\u51FA\u9C9C\u4EAE\u84DD\u8272\u3002", noteEn: "A blue-edged crown sits above the eyes and the rounded tail shines yellow." },
  { chapter: "c11", kind: "picassotrigger", name: "\u6BD5\u52A0\u7D22\u9CDE\u9C80", en: "Picasso triggerfish", form: "trigger", mark: "maze", colors: ["cbb78e", "4e647f", "e5ad59"], note: "\u8138\u4E0A\u6709\u51E0\u4F55\u84DD\u7EBF\uFF0C\u81C0\u9CCD\u524D\u6392\u5217\u7740\u659C\u5411\u6DF1\u7EB9\u3002", noteEn: "Blue geometry marks the face and diagonal dark bars cross the lower rear flank." },
  { chapter: "c11", kind: "leopardwrasse", name: "\u8C79\u7EB9\u6D77\u732A\u9C7C", en: "Leopard wrasse", form: "wrasse", mark: "spots", colors: ["bc8c76", "ecd3a3", "676976"], note: "\u6EE1\u8EAB\u5706\u6591\u5728\u80CC\u90E8\u66F4\u5BC6\uFF0C\u7EC6\u957F\u7684\u5634\u7AEF\u7565\u5411\u524D\u4F38\u3002", noteEn: "Dense round spots follow the back above a gently projecting snout." },
  { chapter: "c11", kind: "paletteparrot", name: "\u9713\u5F69\u9E66\u5634\u9C7C", en: "Stoplight parrotfish", form: "parrot", mark: "scale", colors: ["66aaa0", "e1a45e", "7e81bb"], note: "\u7EFF\u84DD\u8272\u9CDE\u7247\u8FB9\u7F18\u6620\u51FA\u6696\u8272\uFF0C\u539A\u5634\u95ED\u5408\u65F6\u50CF\u77ED\u77ED\u7684\u9E1F\u5599\u3002", noteEn: "Warm-edged blue-green scales lead into the stout fused beak." },
  { chapter: "c18", kind: "sunburstanthias", name: "\u65ED\u65E5\u82B1\u9BA8", en: "Sunburst anthias", form: "anthias", mark: "scale", colors: ["d78491", "edce70", "c383b4"], note: "\u91D1\u8272\u7EC6\u9CDE\u7EB9\u94FA\u5728\u73AB\u7C89\u8272\u8EAB\u4F53\u4E0A\uFF0C\u4E24\u6839\u5C16\u5C3E\u4F38\u5411\u540E\u65B9\u3002", noteEn: "Gold margins trace the pink scales above a fork with sharp tips." },
  { chapter: "c18", kind: "squareanthias", name: "\u65B9\u6591\u82B1\u9BA8", en: "Squarespot anthias", form: "anthias", mark: "patch", colors: ["cc839f", "b28dd0", "e6bc72"], note: "\u7C89\u8272\u4F53\u4FA7\u4E2D\u592E\u6709\u4E00\u5757\u63A5\u8FD1\u5E73\u65B9\u5F62\u7684\u7D2B\u8272\u6591\u3002", noteEn: "A distinctly squared lilac patch lies across the centre of the pink flank." },
  { chapter: "c18", kind: "bartlettanthias", name: "\u5DF4\u6C0F\u82B1\u9BA8", en: "Bartlett's anthias", form: "anthias", mark: "crest", colors: ["bb81b6", "e4c360", "ea9eb0"], note: "\u80CC\u90E8\u548C\u4E0A\u534A\u5C3E\u4E3A\u91D1\u9EC4\uFF0C\u4E0B\u4FA7\u5448\u7C89\u7D2B\u8272\u3002", noteEn: "Golden yellow colour runs along the back above pink-purple lower flanks." },
  { chapter: "c18", kind: "scissortaildart", name: "\u526A\u5C3E\u9556\u867E\u864E", en: "Scissortail dartfish", form: "dart", mark: "line", colors: ["a4c6bd", "505872", "e1b779"], note: "\u4E00\u5BF9\u6DF1\u8272\u5C3E\u53C9\u50CF\u5F20\u5F00\u7684\u526A\u5C16\uFF0C\u8EAB\u8EAF\u7EA4\u7EC6\u3002", noteEn: "Dark edges frame the twin blades of the deeply forked tail." },
  { chapter: "c3", kind: "leafyseadragon", name: "\u53F6\u5F62\u6D77\u9F99", en: "Leafy seadragon", form: "leaf", mark: "leaf", colors: ["a2ac71", "d3bb70", "838da1"], note: "\u8EAF\u5E72\u4E0E\u5C3E\u90E8\u4F38\u51FA\u53F6\u72B6\u9644\u80A2\uFF0C\u8FD0\u52A8\u65F6\u4EFF\u4F5B\u6210\u675F\u6D77\u85FB\u3002", noteEn: "Leaf-like lobes project from the trunk and tail and sway like weed." },
  { chapter: "c3", kind: "seamoth", name: "\u6D77\u86FE\u9C7C", en: "Dragon sea moth", form: "wing", mark: "marble", colors: ["ae9779", "789eab", "d1b88d"], note: "\u5C55\u5F00\u7684\u80F8\u9CCD\u50CF\u77ED\u7FC5\uFF0C\u5C16\u543B\u5728\u6241\u5E73\u5934\u90E8\u524D\u8F7B\u8F7B\u6446\u52A8\u3002", noteEn: "Wing-like pectorals flank a flattened body ending in a narrow snout." },
  { chapter: "c3", kind: "dragonwrasse", name: "\u9F99\u987B\u6D77\u732A\u9C7C\u5E7C\u9C7C", en: "Juvenile rockmover wrasse", form: "wrasse", mark: "leaf", colors: ["9e9b79", "d0bd97", "68796e"], note: "\u9AD8\u9AD8\u7FD8\u8D77\u7684\u80CC\u9CCD\u548C\u4E0D\u6574\u9F50\u7684\u4F53\u6591\u50CF\u4E00\u7247\u6F02\u53F6\u3002", noteEn: "An elevated dorsal crest and ragged marbling recall a floating leaf." },
  { chapter: "c3", kind: "orangegrouper", name: "\u73CA\u745A\u77F3\u6591\u9C7C", en: "Coral hind", form: "bass", mark: "spots", colors: ["d68665", "85bed0", "a56367"], note: "\u6A58\u7EA2\u8272\u8EAB\u8EAF\u70B9\u7F00\u84DD\u6591\uFF0C\u5634\u90E8\u5BBD\u539A\uFF0C\u80F8\u9CCD\u5706\u949D\u3002", noteEn: "Blue spots punctuate an orange-red body with a deep mouth and rounded fins." },
  { chapter: "c3", kind: "threadfinbutterfly", name: "\u4E1D\u9CCD\u8776\u9C7C", en: "Threadfin butterflyfish", form: "beak", mark: "chevron", colors: ["ebe0b3", "6f6574", "e7bd5e"], note: "\u6D45\u8272\u524D\u8EAB\u7ED8\u7740\u6210\u7EC4\u76F8\u4EA4\u7684\u659C\u7EBF\uFF0C\u540E\u534A\u90E8\u53D8\u9EC4\u3002", noteEn: "Opposing diagonal bands cross the pale front half ahead of a yellow hindbody." },
  { chapter: "c19", kind: "bicolourangel", name: "\u53CC\u8272\u795E\u4ED9\u9C7C", en: "Bicolor angelfish", form: "angel", mark: "half", colors: ["e8c954", "657cad", "a4bdcd"], note: "\u524D\u534A\u8EAB\u548C\u5C3E\u90E8\u4EAE\u9EC4\uFF0C\u540E\u534A\u8EAB\u662F\u6DF1\u84DD\u8272\u3002", noteEn: "A yellow forebody and tail enclose a notably blue rear flank." },
  { chapter: "c19", kind: "majesticangel", name: "\u84DD\u9762\u795E\u4ED9\u9C7C", en: "Bluegirdled angelfish", form: "angel", mark: "saddles", colors: ["59769a", "f0c66f", "81b1be"], note: "\u91D1\u9EC4\u4E0E\u84DD\u7070\u7684\u5927\u5757\u8272\u9762\u4EE5\u4EAE\u84DD\u8FB9\u5206\u5F00\u3002", noteEn: "Large blue and gold panels are separated by a brighter blue margin." },
  { chapter: "c19", kind: "flasherwrasse", name: "\u9EA6\u6C0F\u95EA\u5149\u9686\u5934\u9C7C", en: "McCosker's flasher wrasse", form: "wrasse", mark: "lines", colors: ["df8a68", "93a9d1", "eeb955"], note: "\u6A59\u7EA2\u8272\u8EAB\u4F53\u4E0A\u7684\u84DD\u7EBF\u4E00\u76F4\u901A\u5411\u4E1D\u72B6\u5EF6\u4F38\u7684\u80CC\u9CCD\u3002", noteEn: "Blue lines run over orange flanks below the extended dorsal filament." },
  { chapter: "c19", kind: "sunsetwrasse", name: "\u65E5\u843D\u9526\u9C7C", en: "Sunset wrasse", form: "wrasse", mark: "half", colors: ["75aaa2", "cc8c83", "dfca82"], note: "\u8EAB\u4E0A\u84DD\u7EFF\u548C\u6A59\u7EA2\u4EA4\u9519\uFF0C\u5634\u65C1\u6709\u6D45\u8272\u7EC6\u7EBF\u3002", noteEn: "Teal and warm orange meet at the flank with narrow light marks at the mouth." },
  { chapter: "c12", kind: "clowntrigger", name: "\u5C0F\u4E11\u9CDE\u9C80", en: "Clown triggerfish", form: "trigger", mark: "piebald", colors: ["504a63", "eee1bb", "e3b758"], note: "\u6DF1\u8272\u8179\u90E8\u94FA\u7740\u5706\u767D\u70B9\uFF0C\u543B\u7AEF\u56F4\u7740\u9C9C\u660E\u7684\u9EC4\u8272\u5507\u5708\u3002", noteEn: "Big ivory spots cover the lower flank beneath a bright yellow mouth ring." },
  { chapter: "c12", kind: "panthergrouper", name: "\u8001\u9F20\u6591", en: "Humpback grouper", form: "bass", mark: "spots", colors: ["dfd0b3", "645967", "bd9c81"], note: "\u6DE1\u8272\u9C7C\u8EAB\u5BC6\u5E03\u6DF1\u8272\u5706\u70B9\uFF0C\u5934\u90E8\u5C0F\uFF0C\u80CC\u7EBF\u9686\u8D77\u3002", noteEn: "A small head gives way to an arched, cream-coloured back covered in dark spots." },
  { chapter: "c12", kind: "ribbonmoray", name: "\u84DD\u5E26\u88F8\u80F8\u9CDD", en: "Ribbon eel", form: "eel", mark: "crest", colors: ["557ca7", "e5c75b", "84b5c8"], note: "\u84DD\u8272\u7EC6\u957F\u8EAB\u4F53\u9876\u90E8\u662F\u4E00\u9053\u4EAE\u9EC4\u9CCD\u7F18\uFF0C\u9F3B\u5B54\u524D\u4F38\u4F3C\u53F6\u3002", noteEn: "A yellow crest runs along the ribbon-blue trunk to the flared nostrils." },
  { chapter: "c12", kind: "harlequinsweetlips", name: "\u5C0F\u4E11\u80E1\u6912\u9CB7\u5E7C\u9C7C", en: "Juvenile harlequin sweetlips", form: "bass", mark: "piebald", colors: ["ac7c62", "eee0b9", "736376"], note: "\u8910\u8272\u8EAB\u4F53\u4E0A\u662F\u5927\u5757\u4E0D\u89C4\u5219\u5976\u767D\u6591\uFF0C\u6446\u52A8\u65F6\u5C3E\u9CCD\u5F20\u5F00\u3002", noteEn: "Large irregular cream patches move with the softly fanned tail." },
  { chapter: "c4", kind: "pineconefish", name: "\u677E\u7403\u9C7C", en: "Pinecone fish", form: "box", mark: "scale", colors: ["d4aa59", "696377", "e5cf91"], note: "\u7C97\u9CDE\u7684\u6DF1\u8272\u8FB9\u7F18\u628A\u91D1\u9EC4\u8272\u9C7C\u8EAB\u5206\u6210\u677E\u679C\u72B6\u7F51\u683C\u3002", noteEn: "Dark scale margins divide a gold flank into a pinecone lattice." },
  { chapter: "c4", kind: "flashlightfish", name: "\u53CC\u9CCD\u5947\u773C\u9CB7", en: "Splitfin flashlightfish", form: "bass", mark: "glow", colors: ["515975", "a9e7ce", "9cacbe"], note: "\u6DF1\u8272\u5934\u90E8\u7684\u773C\u775B\u4E0B\u65B9\uFF0C\u6709\u4E00\u5757\u6D45\u8272\u7684\u53D1\u5149\u5668\u3002", noteEn: "Look beneath the eye for a pale luminous organ against the dark head." },
  { chapter: "c4", kind: "squirrelfish", name: "\u7EB5\u5E26\u91D1\u9CDE\u9C7C", en: "Longspine squirrelfish", form: "bass", mark: "lines", colors: ["d88978", "eed5ad", "a66f78"], note: "\u7EA2\u8272\u4F53\u4FA7\u7684\u6D45\u7EBF\u4E0E\u5927\u773C\u9192\u76EE\uFF0C\u786C\u80CC\u9CCD\u50CF\u4E00\u6392\u5C0F\u65D7\u3002", noteEn: "Pale lines, a large eye and a spiny dorsal stand out on the red flank." },
  { chapter: "c4", kind: "soldierfish", name: "\u5927\u773C\u952F\u9CDE\u9C7C", en: "Bigscale soldierfish", form: "bass", mark: "scale", colors: ["cf8177", "e6a782", "884f67"], note: "\u7EA2\u8272\u8EAB\u4F53\u8986\u76D6\u5927\u9CDE\uFF0C\u62AC\u5934\u65F6\u6697\u8272\u5927\u773C\u683C\u5916\u663E\u773C\u3002", noteEn: "A dark, enlarged eye leads the red body and its conspicuous scales." },
  { chapter: "c4", kind: "glasseye", name: "\u73BB\u7483\u5927\u773C\u9CB7", en: "Glasseye snapper", form: "bass", mark: "bars", colors: ["bb8582", "d5a393", "81657b"], note: "\u5927\u773C\u5916\u6709\u6D45\u8272\u8679\u819C\uFF0C\u73AB\u7EA2\u8272\u4F53\u4FA7\u9690\u7EA6\u53EF\u89C1\u6DF1\u7AD6\u7EB9\u3002", noteEn: "Broad shadowy bars sit below a pale-ringed eye on a rose-red flank." },
  { chapter: "c20", kind: "redtoothtrigger", name: "\u7EA2\u7259\u9CDE\u9C80", en: "Redtoothed triggerfish", form: "trigger", mark: "solid", colors: ["7385a8", "9dbbd2", "60577c"], note: "\u84DD\u7D2B\u8272\u5C3E\u9CCD\u5206\u6210\u4E24\u9053\u5F2F\u6708\u5C16\uFF0C\u4ED4\u7EC6\u770B\u543B\u7AEF\u5E26\u4E00\u70B9\u7EA2\u3002", noteEn: "Two crescent points curl from the violet tail behind a small reddish mouth." },
  { chapter: "c20", kind: "scribbledfilefish", name: "\u6D82\u7EB9\u9509\u9CDE\u9C80", en: "Scrawled filefish", form: "beak", mark: "maze", colors: ["a8ab7f", "789eae", "cebc86"], note: "\u957F\u543B\u540E\u7684\u4F53\u4FA7\u5E03\u6EE1\u84DD\u8272\u6D82\u7EB9\uFF0C\u7B2C\u4E00\u80CC\u68D8\u7A81\u51FA\u3002", noteEn: "Blue scrawls cross the long flank under a single raised dorsal spine." },
  { chapter: "c20", kind: "pinnatebatfish", name: "\u71D5\u5F62\u8759\u8760\u9C7C\u5E7C\u9C7C", en: "Juvenile pinnate batfish", form: "pennant", mark: "edge", colors: ["514859", "df9469", "b47b73"], note: "\u9ED1\u8EAB\u56DB\u5468\u56F4\u7740\u6A58\u8FB9\uFF0C\u4E0A\u4E0B\u4E24\u7247\u957F\u9CCD\u628A\u8F6E\u5ED3\u62C9\u9AD8\u3002", noteEn: "An orange outline follows a dark, tall silhouette formed by long dorsal and anal fins." },
  { chapter: "c20", kind: "razorfish", name: "\u6761\u7EB9\u867E\u9C7C", en: "Shrimpfish", form: "needle", mark: "line", colors: ["afbec1", "695c76", "ded4b0"], note: "\u4E00\u6761\u6DF1\u7EBF\u6CBF\u7740\u94F6\u8272\u9C7C\u8EAB\uFF0C\u5E38\u4EE5\u5934\u671D\u4E0B\u7684\u59FF\u6001\u60AC\u505C\u3002", noteEn: "A dark line marks a narrow silver body that often hovers head-down." },
  { chapter: "c13", kind: "bluespotstingray", name: "\u84DD\u6591\u6761\u5C3E\u9B5F", en: "Bluespotted ribbontail ray", form: "ray", mark: "spots", colors: ["a99c65", "81c9d6", "ddbd88"], note: "\u5706\u5F62\u7FFC\u76D8\u4E0A\u6563\u7740\u7535\u84DD\u70B9\uFF0C\u5F80\u540E\u6536\u6210\u7EC6\u957F\u6761\u7EB9\u5C3E\u3002", noteEn: "Electric blue spots spread across the rounded disc ahead of its ribbon tail." },
  { chapter: "c13", kind: "flyinggurnard", name: "\u98DE\u89D2\u9C7C", en: "Flying gurnard", form: "wing", mark: "edge", colors: ["aa9884", "81bfd1", "6e7b99"], note: "\u5DE8\u5927\u7684\u80F8\u9CCD\u50CF\u6298\u6247\u6253\u5F00\uFF0C\u5916\u7F18\u548C\u6247\u9762\u5E26\u6D45\u84DD\u5149\u70B9\u3002", noteEn: "Broad, fan-like pectorals flash blue edges when spread above the seabed." },
  { chapter: "c13", kind: "peacockflounder", name: "\u8C79\u7EB9\u9C86", en: "Peacock flounder", form: "flat", mark: "ocelli", colors: ["ada080", "80bbcd", "736883"], note: "\u4E24\u4E2A\u773C\u775B\u90FD\u5728\u671D\u4E0A\u7684\u4E00\u4FA7\uFF0C\u6241\u5E73\u7684\u9C7C\u8EAB\u6709\u84DD\u8272\u73AF\u6591\u3002", noteEn: "Both eyes sit on the upper side amid blue-ringed spots on the flat disc." },
  { chapter: "c13", kind: "yellowgoatfish", name: "\u9EC4\u5C3E\u7EEF\u9CA4", en: "Yellow goatfish", form: "perch", mark: "line", colors: ["e3c674", "f1e4c7", "c38f6d"], note: "\u4E00\u9053\u91D1\u9EC4\u8272\u7EBF\u901A\u5230\u5206\u53C9\u5C3E\uFF0C\u4E0B\u5DF4\u7684\u4E00\u5BF9\u987B\u6307\u5411\u6C99\u9762\u3002", noteEn: "A yellow stripe leads to a forked tail and two chin barbels trail over the sand." },
  { chapter: "c13", kind: "midasblenny", name: "\u91D1\u8272\u9CDA", en: "Midas blenny", form: "blenny", mark: "fade", colors: ["d6a653", "f2cb7d", "759eac"], note: "\u91D1\u8272\u9C7C\u8EAB\u4FEE\u957F\uFF0C\u84DD\u8FB9\u5927\u773C\u7ACB\u5728\u77ED\u949D\u5934\u90E8\u4E24\u4FA7\u3002", noteEn: "A blue eye rim stands out on a blunt head ahead of a slim gold body." },
  { chapter: "c13", kind: "pearlyjawfish", name: "\u9EC4\u5934\u540E\u988C\u9C7C", en: "Yellowhead jawfish", form: "goby", mark: "head", colors: ["a4b5bf", "e8ce75", "83a4b5"], note: "\u4E00\u9897\u5976\u9EC4\u7684\u5934\u63A2\u5728\u73CD\u73E0\u84DD\u8272\u7EC6\u8EAB\u4E4B\u524D\u3002", noteEn: "A soft yellow head rises above the pale pearly-blue trunk." },
  { chapter: "c5", kind: "queenparrot", name: "\u5973\u738B\u9E66\u5634\u9C7C", en: "Queen parrotfish", form: "parrot", mark: "scale", colors: ["76b4a9", "bc85ad", "86bed2"], note: "\u988A\u65C1\u6709\u5E26\u7C89\u7D2B\u7684\u7EB9\u8DEF\uFF0C\u5927\u7247\u9752\u7EFF\u9CDE\u7247\u5C42\u5C42\u8986\u53E0\u3002", noteEn: "Mauve cheek markings run into rows of large overlapping turquoise scales." },
  { chapter: "c5", kind: "opah", name: "\u6708\u9C7C", en: "Opah", form: "disk", mark: "spots", colors: ["8b9ab1", "e7cbb6", "cf7772"], note: "\u63A5\u8FD1\u5706\u76D8\u7684\u94F6\u7070\u8272\u4F53\u4FA7\u70B9\u7740\u6D45\u6591\uFF0C\u9570\u72B6\u80F8\u9CCD\u504F\u7EA2\u3002", noteEn: "Pale spots dot the silvery disc above red sickle-shaped pectorals." },
  { chapter: "c5", kind: "rainbowrunner", name: "\u7EBA\u9524\u9C24", en: "Rainbow runner", form: "runner", mark: "lines", colors: ["78acaa", "e5cb7a", "7794b7"], note: "\u84DD\u8272\u4E0E\u9EC4\u8272\u7A84\u7EB9\u6CBF\u7EC6\u957F\u8EAF\u5E72\u6392\u5217\uFF0C\u5C3E\u9CCD\u6DF1\u53C9\u3002", noteEn: "Blue and yellow stripes extend along a spindle body into a deeply forked tail." },
  { chapter: "c5", kind: "sailfish", name: "\u65D7\u9C7C", en: "Indo-Pacific sailfish", form: "bill", mark: "sail", colors: ["667f9f", "93b9ce", "9595c1"], note: "\u6781\u9AD8\u7684\u80CC\u9CCD\u50CF\u5C55\u5F00\u7684\u5E06\uFF0C\u957F\u543B\u5728\u6DF1\u53C9\u5C3E\u7684\u53E6\u4E00\u7AEF\u3002", noteEn: "A tall, sail-like dorsal balances a long bill and crescent tail." },
  { chapter: "c5", kind: "mahimahi", name: "\u9CAF\u9CC5", en: "Mahi-mahi", form: "runner", mark: "spots", colors: ["7bb390", "e5c96a", "5c98ae"], note: "\u989D\u5934\u9661\u76F4\uFF0C\u91D1\u9EC4\u8272\u4FA7\u8179\u6709\u84DD\u6591\uFF0C\u4E00\u9053\u957F\u80CC\u9CCD\u4ECE\u5934\u5EF6\u81F3\u5C3E\u6839\u3002", noteEn: "A long dorsal sweeps back from a steep forehead above a gold flank speckled blue." },
  { chapter: "c14", kind: "sunsethogfish", name: "\u897F\u73ED\u7259\u72D0\u9CB7", en: "Spanish hogfish", form: "wrasse", mark: "half", colors: ["d7b25c", "9c87b2", "e3c57c"], note: "\u80CC\u524D\u65B9\u7684\u7D2B\u8272\u5757\u4E0E\u91D1\u9EC4\u8272\u8179\u90E8\u548C\u5C3E\u90E8\u9C9C\u660E\u8854\u63A5\u3002", noteEn: "A violet patch across the upper forebody meets a golden belly and tail." },
  { chapter: "c14", kind: "johndory", name: "\u6D77\u9C82", en: "John Dory", form: "disk", mark: "ocelli", colors: ["afa884", "706274", "ddca88"], note: "\u6A44\u6984\u8272\u76D8\u8EAB\u4E24\u4FA7\u5404\u6709\u9192\u76EE\u7684\u6DF1\u5706\u6591\uFF0C\u80CC\u90E8\u7EC6\u68D8\u9AD8\u7ACB\u3002", noteEn: "A dark flank spot lies beneath slender dorsal spines on a compressed olive body." },
  { chapter: "c14", kind: "pilotfish", name: "\u821F\u9C24", en: "Pilot fish", form: "runner", mark: "bars", colors: ["a0b6c1", "576882", "cdd3cb"], note: "\u6570\u9053\u6DF1\u5BBD\u6A2A\u5E26\u5728\u94F6\u84DD\u8272\u9C7C\u8EAB\u4E0A\u5F62\u6210\u9192\u76EE\u7684\u660E\u6697\u8282\u594F\u3002", noteEn: "Broad dark bars alternate with silver-blue gaps along the fusiform body." },
  { chapter: "c14", kind: "cobia", name: "\u519B\u66F9\u9C7C", en: "Cobia", form: "runner", mark: "lines", colors: ["8e998a", "e0d3ad", "5e7180"], note: "\u957F\u800C\u539A\u5B9E\u7684\u8EAB\u8EAF\u4E24\u4FA7\uFF0C\u5404\u6709\u4E00\u6761\u6D45\u8272\u7EB5\u7EB9\u3002", noteEn: "Pale lateral stripes extend along the long, robust olive-brown body." },
  { chapter: "c6", kind: "barreleye", name: "\u7BA1\u773C\u9C7C", en: "Barreleye", form: "bass", mark: "dome", colors: ["70968f", "aad4b0", "586575"], note: "\u534A\u900F\u660E\u7A79\u9876\u4E2D\u9732\u51FA\u4E00\u5BF9\u5411\u4E0A\u671B\u7684\u7EFF\u773C\u3002", noteEn: "Two green tubular eyes point up inside a translucent head dome." },
  { chapter: "c6", kind: "hatchetfish", name: "\u94F6\u65A7\u9C7C", en: "Marine hatchetfish", form: "hatchet", mark: "glow", colors: ["9caec1", "d1e7d2", "63718c"], note: "\u94F6\u8272\u8179\u90E8\u50CF\u4E00\u7247\u65A7\u5203\uFF0C\u4E0B\u7F18\u6392\u7740\u73E0\u70B9\u822C\u7684\u53D1\u5149\u5668\u3002", noteEn: "The silver blade-shaped belly carries a row of bead-like photophores." },
  { chapter: "c6", kind: "scabbardfish", name: "\u5E26\u9C7C", en: "Largehead hairtail", form: "eel", mark: "solid", colors: ["9aacc1", "d7d8d4", "728496"], note: "\u94F6\u8272\u8EAB\u8EAF\u6241\u5E73\u800C\u7EC6\u957F\uFF0C\u5411\u540E\u9010\u6E10\u6536\u6210\u53D1\u4E1D\u822C\u7684\u5C3E\u3002", noteEn: "A flat silver ribbon tapers gradually into a hair-thin tail." },
  { chapter: "c6", kind: "velvetbelly", name: "\u7ED2\u8179\u706F\u9CA8", en: "Velvet belly lanternshark", form: "shark", mark: "glow", colors: ["7a8190", "a6c9c0", "4c4a63"], note: "\u7EC6\u957F\u7684\u9CA8\u9C7C\u6709\u6697\u8272\u8179\u9762\uFF0C\u5C0F\u53D1\u5149\u5668\u50CF\u9897\u7C92\u822C\u6563\u5E03\u3002", noteEn: "A darker belly with small photophores lies beneath a slender shark silhouette." },
  { chapter: "c6", kind: "snipeeel", name: "\u7EBF\u53E3\u9CD7", en: "Snipe eel", form: "eel", mark: "beak", colors: ["9697b2", "b9c3cf", "786984"], note: "\u5934\u90E8\u4E0A\u4E0B\u988C\u7EC6\u957F\u4E14\u5206\u5F00\uFF0C\u8EAB\u8EAF\u6536\u6210\u67D4\u8F6F\u7EC6\u7EBF\u3002", noteEn: "A fine, tapering trunk extends behind a long pair of curved beak-like jaws." },
  { chapter: "c7", kind: "goldentrevally", name: "\u9EC4\u91D1\u9CB9", en: "Golden trevally", form: "runner", mark: "bars", colors: ["d1ae62", "715d66", "e9d58e"], note: "\u91D1\u9EC4\u4F53\u4FA7\u88AB\u4E00\u9053\u9053\u7A84\u9ED1\u5E26\u5206\u5F00\uFF0C\u900F\u660E\u5C0F\u9CCD\u8F7B\u8F7B\u6446\u52A8\u3002", noteEn: "Narrow dark bars divide a golden flank above small paired fins." },
  { chapter: "c7", kind: "amberjack", name: "\u9AD8\u4F53\u9C24", en: "Greater amberjack", form: "runner", mark: "line", colors: ["939eaa", "d5bc7d", "738aa1"], note: "\u6DE1\u9EC4\u8272\u7EBF\u6CBF\u9AD8\u80CC\u7684\u94F6\u7070\u8EAB\u8EAF\u5EF6\u4F38\u81F3\u5C3E\u67C4\u3002", noteEn: "An amber line follows the silver, high-backed body to a narrow tail stalk." },
  { chapter: "c7", kind: "wolffish", name: "\u5927\u897F\u6D0B\u72FC\u9C7C", en: "Atlantic wolffish", form: "blenny", mark: "bars", colors: ["9596a6", "696a82", "c0b4b6"], note: "\u5706\u949D\u7684\u5927\u5934\u548C\u5BBD\u5634\u8FDE\u7740\u5E03\u6EE1\u6697\u5E26\u7684\u957F\u4F53\u3002", noteEn: "A heavy blunt head and a broad jaw lead a long, dark-barred body." },
  { chapter: "c7", kind: "lancetfish", name: "\u957F\u543B\u5E06\u8725\u9C7C", en: "Longnose lancetfish", form: "bill", mark: "sail", colors: ["899cb6", "cacbd1", "7585a0"], note: "\u9AD8\u9AD8\u80CC\u9CCD\u7ACB\u5728\u8EAB\u8EAF\u4E2D\u6BB5\uFF0C\u5634\u90E8\u72ED\u957F\u5C16\u7EC6\u3002", noteEn: "A prominent mid-body dorsal rises above a slim silver body and pointed jaws." },
  { chapter: "c7", kind: "oceanicwhitetip", name: "\u8FDC\u6D0B\u767D\u9CCD\u9CA8", en: "Oceanic whitetip shark", form: "shark", mark: "tips", colors: ["939793", "c1c5bb", "e4ddc5"], note: "\u5706\u949D\u80F8\u9CCD\u548C\u7B2C\u4E00\u80CC\u9CCD\u7684\u7AEF\u90E8\u5E26\u7740\u4E73\u767D\u8272\u3002", noteEn: "Cream-white tips mark the rounded pectorals and first dorsal." },
  { chapter: "c15", kind: "stoplightloosejaw", name: "\u7EA2\u5149\u5DE8\u53E3\u9C7C", en: "Stoplight loosejaw", form: "needle", mark: "glow", colors: ["655c72", "d77c78", "a7c9bd"], note: "\u773C\u4E0B\u7684\u5C0F\u7EA2\u5149\u70B9\u548C\u7EA4\u957F\u7684\u4E0B\u988C\u5728\u6DF1\u8272\u8F6E\u5ED3\u4E2D\u7279\u522B\u660E\u663E\u3002", noteEn: "A reddish suborbital spot glints above a long, delicate lower jaw." },
  { chapter: "c15", kind: "bristlemouth", name: "\u94BB\u5149\u9C7C", en: "Bristlemouth", form: "dart", mark: "glow", colors: ["8a8495", "c6dcc5", "68677d"], note: "\u7EC6\u5C0F\u8EAB\u8EAF\u7684\u4E0B\u4FA7\u6709\u4E00\u6392\u5FAE\u5149\u70B9\uFF0C\u50CF\u6392\u9F50\u7684\u94C6\u9489\u3002", noteEn: "Small photophores line the lower side like evenly spaced rivets." },
  { chapter: "c15", kind: "slickhead", name: "\u5E73\u5934\u6DF1\u6D77\u9C7C", en: "Slickhead", form: "runner", mark: "solid", colors: ["8c899d", "c3c5c8", "686879"], note: "\u5149\u6ED1\u5934\u90E8\u5FAE\u5FAE\u524D\u503E\uFF0C\u80CC\u7EBF\u5728\u5934\u540E\u7F13\u7F13\u5347\u8D77\u3002", noteEn: "A smooth-sloping head leads into a softly arched, dusky back." },
  { chapter: "c15", kind: "grenadier", name: "\u9F20\u5C3E\u9CD5", en: "Grenadier", form: "taper", mark: "scale", colors: ["a393a1", "c9b9af", "796b81"], note: "\u5934\u5927\u800C\u8F6E\u5ED3\u6D51\u5706\uFF0C\u9010\u6E10\u53D8\u7EC6\u7684\u5C3E\u90E8\u6CA1\u6709\u5206\u53C9\u3002", noteEn: "The large rounded head tapers into a long, unforked rattail." },
  { chapter: "c15", kind: "tripodfish", name: "\u4E09\u811A\u5947\u68D8\u9C7C", en: "Tripod fish", form: "tripod", mark: "solid", colors: ["a096a5", "c2b6ac", "736e88"], note: "\u8179\u9CCD\u4E0E\u5C3E\u9CCD\u7684\u9CCD\u6761\u7279\u522B\u4FEE\u957F\uFF0C\u80FD\u50CF\u4E09\u811A\u67B6\u4E00\u6837\u6491\u5728\u5E95\u90E8\u3002", noteEn: "Long pelvic and caudal rays form three supports beneath the resting body." },
  { chapter: "c15", kind: "telescopefish", name: "\u671B\u8FDC\u955C\u9C7C", en: "Telescopefish", form: "dart", mark: "glow", colors: ["8e90ac", "b4c5cf", "6b6684"], note: "\u5411\u524D\u7684\u7BA1\u72B6\u5927\u773C\u5360\u636E\u5C0F\u5934\u7684\u524D\u7F18\u3002", noteEn: "Large forward-directed tubular eyes sit at the very front of a small head." },
  { chapter: "c15", kind: "blackdragonfish", name: "\u9ED1\u5DE8\u53E3\u9C7C", en: "Black dragonfish", form: "eel", mark: "glow", colors: ["585776", "9ad7c9", "9e819f"], note: "\u7EC6\u957F\u6697\u8272\u8179\u4FA7\u6709\u53D1\u5149\u5668\uFF0C\u988C\u4E0B\u4E00\u6839\u7EC6\u987B\u5411\u540E\u98D8\u3002", noteEn: "Small photophores flank a long dark trunk behind a slender chin barbel." },
  { chapter: "c15", kind: "tubeshoulder", name: "\u7BA1\u80A9\u9C7C", en: "Tubeshoulder", form: "runner", mark: "glow", colors: ["887f94", "b4cab8", "6b657c"], note: "\u80A9\u533A\u7684\u53D1\u5149\u7EC4\u7EC7\u4E0E\u4F53\u8179\u7684\u7EC6\u5C0F\u5149\u70B9\u5F62\u6210\u4E24\u79CD\u4E0D\u540C\u4EAE\u5EA6\u3002", noteEn: "A brighter shoulder organ contrasts with the smaller lights along the belly." },
  { chapter: "c8", kind: "gianttrevally", name: "\u6D6A\u4EBA\u9CB9", en: "Giant trevally", form: "runner", mark: "solid", colors: ["94acae", "ced0bc", "6a899a"], note: "\u8EAB\u4F53\u539A\u800C\u9AD8\uFF0C\u989D\u5934\u9661\u76F4\uFF0C\u80F8\u9CCD\u7EC6\u957F\u5F2F\u66F2\u3002", noteEn: "A steep forehead and long sickle pectorals define the deep silver body." },
  { chapter: "c8", kind: "dogtoothtuna", name: "\u88F8\u72D0\u9CA3", en: "Dogtooth tuna", form: "runner", mark: "crest", colors: ["8295ab", "cae1cf", "646f8d"], note: "\u6DF1\u84DD\u80CC\u7EBF\u8FDE\u5411\u6708\u7259\u5C3E\uFF0C\u91D1\u5C5E\u94F6\u767D\u7684\u8179\u4FA7\u7F3A\u5C11\u660E\u663E\u6761\u5E26\u3002", noteEn: "A dark dorsal line meets a crescent tail above a clean silvery flank." },
  { chapter: "c8", kind: "longfinmako", name: "\u957F\u9CCD\u9CAD\u9CA8", en: "Longfin mako shark", form: "shark", mark: "solid", colors: ["738ea6", "beced0", "556a87"], note: "\u72ED\u5C16\u7684\u543B\u4E0E\u957F\u80F8\u9CCD\u8854\u63A5\u6210\u4FEE\u957F\u7684\u6DF1\u84DD\u8F6E\u5ED3\u3002", noteEn: "An acute snout and long pectorals extend the sleek dark-blue outline." },
  { chapter: "c8", kind: "wahoo", name: "\u523A\u9C85", en: "Wahoo", form: "needle", mark: "bars", colors: ["8caec0", "5f87a3", "d2d6cf"], note: "\u7EC6\u957F\u6C99\u68AD\u72B6\u8EAB\u4FA7\u6709\u4E00\u5217\u4E0D\u89C4\u5219\u7684\u7A84\u84DD\u7EB9\u3002", noteEn: "Irregular narrow blue bars cross an elongated torpedo-shaped flank." },
  { chapter: "c8", kind: "rayschool", name: "\u91D1\u9CD0\u6F6E\u9635", en: "Golden cownose ray fever", form: "ray", mark: "plainshoal", colors: ["c7a56e", "eee0a8", "95816b"], note: "\u91D1\u8910\u8272\u9CD0\u7684\u7FFC\u76D8\u540C\u65F6\u4F4E\u4F0F\u4E0E\u62AC\u8D77\uFF0C\u9519\u843D\u6E38\u6210\u4E00\u5E26\u3002", noteEn: "Golden rays bank in an overlapping procession, each wingtip following its neighbour." },
  { chapter: "c9", kind: "tarpon", name: "\u5927\u6D77\u9CA2", en: "Atlantic tarpon", form: "runner", mark: "scale", colors: ["a1bac0", "dbe4d1", "758a9e"], note: "\u7247\u7247\u94F6\u9CDE\u5728\u4F53\u4FA7\u6210\u6392\u53CD\u5149\uFF0C\u4E0B\u988C\u5411\u4E0A\u7A81\u51FA\u3002", noteEn: "Large silver scales reflect in rows above the conspicuously upturned jaw." },
  { chapter: "c9", kind: "marlin", name: "\u84DD\u67AA\u9C7C", en: "Blue marlin", form: "bill", mark: "lines", colors: ["728ea7", "b6d3cf", "839bb5"], note: "\u84DD\u80CC\u6CBF\u7740\u6D41\u7EBF\u578B\u8EAB\u8EAF\u5411\u540E\u6536\u7A84\uFF0C\u957F\u67AA\u72B6\u4E0A\u988C\u7B14\u76F4\u524D\u4F38\u3002", noteEn: "A straight spear bill leads a streamlined blue back and a narrow tail stalk." },
  { chapter: "c9", kind: "rhinopias", name: "\u857E\u4E1D\u9C89", en: "Weedy scorpionfish", form: "wing", mark: "leaf", colors: ["c38996", "d3b1a5", "9a7599"], note: "\u9C7C\u8EAB\u4E0A\u957F\u7740\u788E\u53F6\u4F3C\u7684\u76AE\u74E3\uFF0C\u5BBD\u5927\u80F8\u9CCD\u6258\u4F4F\u84EC\u677E\u7684\u8F6E\u5ED3\u3002", noteEn: "Leaf-like skin flaps fringe a broad head above large supporting pectorals." },
  { chapter: "c9", kind: "baitball", name: "\u94F6\u6F6E\u9C7C\u7FA4\u98CE\u66B4", en: "Silver bait-ball storm", form: "dart", mark: "silvershoal", colors: ["8db2c1", "e1e5cc", "688da7"], note: "\u94F6\u8272\u5C0F\u9C7C\u56F4\u6210\u65CB\u8F6C\u7684\u7403\uFF0C\u8FCE\u5149\u7684\u9C7C\u8179\u5728\u5916\u5708\u95EA\u51FA\u4E00\u9053\u4EAE\u5F27\u3002", noteEn: "A turning school folds into a revolving bait ball, flashing a bright arc around the edge." },
  { chapter: "c9", kind: "galaxybetta", name: "\u661F\u9526\u534A\u6708\u6597\u9C7C \xB7 \u6DE1\u6C34\u7279\u5C55", en: "Galaxy koi halfmoon betta \xB7 freshwater exhibit", form: "betta", mark: "silk", colors: ["7885b4", "e5958e", "f2c492"], note: "\u534A\u6708\u5F62\u5C3E\u6247\u4E0A\u53EF\u4EE5\u9010\u5C42\u627E\u5230\u9526\u9CA4\u8272\u5757\u548C\u7EC6\u5BC6\u9CCD\u6761\u3002\u672C\u54C1\u4E3A\u6DE1\u6C34\u4E3B\u9898\u7279\u5C55\u3002", noteEn: "Koi marbling follows the pleats of a halfmoon tail. This is a freshwater guest exhibit." }
];

// src/marine-fish.ts
var marineFish = marine_fish_default;
var marineFishByKind = new Map(marineFish.map((fish) => [fish.kind, fish]));
function additionalRewards(chapterId) {
  return marineFish.filter((fish) => fish.chapter === chapterId).map((fish) => fish.kind);
}

// src/collection.ts
var timeOfDay = z2.enum(["auto", "dawn", "day", "dusk", "night"]);
function settledFish(aquarium) {
  return aquarium.settled ?? aquarium.selected;
}
function chapter(id3, name3, days, dialogues, species) {
  return { id: id3, name: name3, days, dialogues, rewards: [...species, ...additionalRewards(id3)].map((kind) => id3 + "-" + kind) };
}
var CHAPTERS = [
  chapter("c1", "\u521D\u89C1\u6D45\u6E7E", 1, 1, ["whale", "clownfish"]),
  chapter("c16", "\u5F69\u9CCD\u521D\u9047", 1, 3, ["royalgramma", "firegoby", "banggai", "mandarinfish"]),
  chapter("c10", "\u62FE\u8D1D\u6F6E\u6C60", 2, 4, ["goby", "hermitcrab", "shrimp"]),
  chapter("c2", "\u73CA\u745A\u5C0F\u5F84", 3, 10, ["ray", "tang"]),
  chapter("c17", "\u5CA9\u7F1D\u8BBF\u5BA2", 4, 12, ["neongoby", "longnosehawk", "yasha", "lawnmowerblenny"]),
  chapter("c11", "\u5F69\u9CCD\u7901\u576A", 5, 15, ["butterflyfish", "damselfish", "cleanerwrasse"]),
  chapter("c18", "\u73CA\u745A\u4E0A\u65B9", 6, 18, ["chromis", "anthias", "pajamacardinal", "zebradart"]),
  chapter("c3", "\u6F6E\u6C50\u82B1\u56ED", 7, 20, ["turtle", "sardines", "seahorse"]),
  chapter("c19", "\u66AE\u8272\u5DE1\u7901", 9, 30, ["flameangel", "coralbeauty", "sixline", "orchiddottyback"]),
  chapter("c12", "\u7901\u9699\u6765\u5BA2", 10, 35, ["pufferfish", "lionfish", "moray", "cuttlefish"]),
  chapter("c4", "\u6708\u5149\u822A\u9053", 14, 50, ["dolphin", "moonfish", "jellyfish"]),
  chapter("c20", "\u7901\u5CB8\u5947\u5F62", 18, 60, ["orangefilefish", "raccoonbutterfly", "boxfish", "pipefish"]),
  chapter("c13", "\u767D\u6C99\u6F5C\u5F84", 22, 75, ["gardeneel", "eagleray"]),
  chapter("c5", "\u6696\u6D41\u8FDC\u822A", 30, 100, ["humpback", "manta", "nautilus"]),
  chapter("c14", "\u5927\u9646\u67B6\u8FB9\u7F18", 45, 150, ["barracuda", "sunfish", "sawfish", "octopus"]),
  chapter("c6", "\u6DF1\u84DD\u56DE\u58F0", 60, 200, ["orca", "lanternfish", "squid"]),
  chapter("c7", "\u9CB8\u843D\u79D8\u5883", 100, 500, ["spermwhale", "hammerhead", "flyingfish"]),
  chapter("c15", "\u5FAE\u5149\u6DF1\u6E0A", 140, 750, []),
  chapter("c8", "\u65E0\u57A0\u5927\u6D0B", 180, 1e3, ["bluewhale", "whaleshark", "oarfish"]),
  chapter("c9", "\u661F\u6D77\u5F52\u822A", 365, 1e3, ["beluga", "coelacanth", "tuna"])
];
var COLLECTION_SIZE = CHAPTERS.reduce((total, c) => total + c.rewards.length, 0);
var speciesIds = z2.array(z2.string().max(100)).max(COLLECTION_SIZE);
var composition = {
  selected: speciesIds,
  density: z2.number().int().min(1).max(100),
  speed: z2.number().min(0.1).max(3),
  reducedMotion: z2.boolean(),
  timeOfDay: timeOfDay.optional(),
  layout: placements.optional()
};
var presetSchema = z2.strictObject({
  ...composition,
  weather: weatherMode.optional(),
  id: z2.string().min(1).max(80),
  name: z2.string().trim().min(1).max(32),
  equipped: z2.array(z2.string().min(1).max(100)).max(100)
});
var preferencesSchema = z2.strictObject({ aquarium: z2.strictObject({
  ...composition,
  enabled: z2.boolean(),
  visibilityChosen: z2.boolean().optional(),
  color: z2.string().regex(/^#[0-9a-fA-F]{6}$/),
  settled: speciesIds.optional(),
  presets: z2.array(presetSchema).max(5).refine((items) => new Set(items.map((p) => p.id)).size === items.length).optional()
}) });
var retiredDecor = /* @__PURE__ */ new Set(["c15-anglerfish", "c15-vampiresquid"]);
var storedAquariumSchema = preferencesSchema.shape.aquarium.extend({
  selected: z2.array(z2.string().max(100)).max(COLLECTION_SIZE + retiredDecor.size).transform((ids3) => ids3.filter((id3) => !retiredDecor.has(id3)))
});
var storedPreferencesSchema = preferencesSchema.extend({
  aquarium: storedAquariumSchema,
  // Version 1 persisted a signature and a badge selection alongside the tank.
  card: z2.strictObject({ badgeIds: z2.array(z2.string().max(100)).max(5), signature: z2.string().max(120) }).optional()
}).transform(({ aquarium }) => ({ aquarium }));
var defaultPreferences = () => ({ aquarium: { enabled: false, selected: [], density: 24, speed: 1, color: "#67c7d8", reducedMotion: false } });
function validatePreferences(input2, unlocked, strict) {
  const { aquarium } = (strict ? preferencesSchema : storedPreferencesSchema).parse(input2);
  const allowed = new Set(unlocked);
  const filter = (ids3) => {
    if (strict && ids3.some((id3) => !allowed.has(id3))) throw new Error("locked decor: choose unlocked rewards");
    return [...new Set(ids3)].filter((id3) => allowed.has(id3));
  };
  const selected = filter(aquarium.selected);
  if (aquarium.settled) aquarium.settled = filter([...aquarium.settled, ...selected]);
  if (aquarium.presets) aquarium.presets = aquarium.presets.map((p) => ({ ...p, selected: filter(p.selected) }));
  return { aquarium: { ...aquarium, selected } };
}
function collectionView(dayProofTimes, roundTimes) {
  const chapters = CHAPTERS.map((c) => {
    const unlocked = dayProofTimes.length >= c.days && roundTimes.length >= c.dialogues;
    return { ...c, rewards: [...c.rewards], unlocked, ...unlocked ? { completedAt: Math.max(dayProofTimes[c.days - 1], roundTimes[c.dialogues - 1]) } : {}, progress: { days: Math.min(dayProofTimes.length, c.days), dialogues: Math.min(roundTimes.length, c.dialogues) } };
  });
  return { chapters, unlockedDecor: chapters.filter((c) => c.unlocked).flatMap((c) => c.rewards) };
}

// src/work-log.ts
import { createHash as createHash2, randomUUID as randomUUID2 } from "node:crypto";
function createWorkLog() {
  let epoch = randomUUID2(), done = 0, failed = 0;
  const results = [];
  let request;
  const key = (id3) => createHash2("sha256").update(epoch + "\n" + id3).digest("hex");
  function record2(id3, result, at) {
    if (result === "done") done++;
    else failed++;
    results.unshift({ key: key(id3), result, at, seq: done + failed });
    if (results.length > 40) results.pop();
  }
  function snapshot(waiting, now = Date.now()) {
    if (request && (now < request.at || now - request.at > 12e3)) request = void 0;
    for (let i = results.length - 1; i >= 0; i--) if (results[i].at > now || now - results[i].at > 12 * 36e5) results.splice(i, 1);
    return { epoch, done, failed, waiting, results: results.slice(), ...request && { request } };
  }
  return {
    record: record2,
    snapshot,
    handoff(signal, unique, now = Date.now()) {
      request = { at: now, ...unique && (signal.state === "approval" || signal.state === "working") ? { direct: key(unique), intent: signal.state, since: signal.since } : {} };
    },
    take() {
      request = void 0;
    },
    clear() {
      epoch = randomUUID2();
      done = failed = 0;
      results.length = 0;
      request = void 0;
    }
  };
}

// src/port.ts
var idlePort = () => ({ state: "idle", count: 0, since: 0 });
var ordinal = (n) => Number.isSafeInteger(n) && n >= 0;
var object = (n) => n && typeof n === "object" ? n : void 0;
var delay = 1500;
var maximumAge = 1e4;
var timeout = 30 * 6e4;
var terminalDuration = 8e3;
var observed = /* @__PURE__ */ new Set(["turn/start", "turn/end", "step/start", "step/end", "approval/asked", "approval/decided"]);
function createPort(onResult) {
  const vessels = /* @__PURE__ */ new Map();
  const recent = /* @__PURE__ */ new Map();
  let flash;
  function prune(now) {
    for (const [id3, ship] of vessels) if (now < ship.seen || now - ship.seen > timeout) vessels.delete(id3);
    for (const [id3, stop] of recent) if (now < stop.ended || now - stop.ended > maximumAge) recent.delete(id3);
    if (flash && (now < flash.since || now - flash.since >= terminalDuration)) flash = void 0;
  }
  function observe(session, event, now = Date.now()) {
    if (!session || !event || !observed.has(event.type) || !session.header || typeof session.id !== "string" || !session.id || session.id.length > 256 || session.header.origin !== void 0 || session.header.parentSession !== void 0 || (session.header.delegationDepth ?? 0) !== 0 || !ordinal(session.inheritedEventCount) || !ordinal(session.firstLiveSeq ?? 0) || !ordinal(event.seq) || event.seq < Math.max(session.inheritedEventCount, session.firstLiveSeq ?? 0) || !ordinal(now) || !ordinal(event.time) || !event.time || event.time > now || now - event.time > maximumAge) return;
    const data = object(event.data);
    if (!data) return;
    prune(now);
    const id3 = session.id, ship = vessels.get(id3), stop = recent.get(id3);
    if (event.seq <= (ship?.seq ?? stop?.seq ?? -1)) return;
    if (event.type === "approval/asked" || event.type === "approval/decided") {
      if (!ship || typeof data.id !== "string" || !data.id || data.id.length > 256) return;
      ship.seq = event.seq;
      ship.seen = now;
      if (event.type === "approval/decided") ship.waiting.delete(data.id);
      else if (!ship.waiting.has(data.id) && ship.waiting.size < 128) ship.waiting.set(data.id, event.time + delay);
      return;
    }
    const turn = data.turn;
    if (!ordinal(turn) || turn < 1 || turn <= (stop?.turn ?? 0)) return;
    if (event.type === "turn/start" || event.type === "step/start") {
      if (event.type === "step/start" && !ordinal(data.step)) return;
      if (!ship || turn > ship.turn) {
        if (!ship && vessels.size >= 128) return;
        vessels.set(id3, { turn, seq: event.seq, seen: now, since: event.time, waiting: /* @__PURE__ */ new Map() });
        recent.delete(id3);
        flash = void 0;
        return;
      }
    }
    if (!ship || ship.turn !== turn) return;
    if (event.type !== "turn/end") {
      ship.seq = event.seq;
      ship.seen = now;
      return;
    }
    const kind = object(data.reason)?.kind;
    if (kind !== "completed" && kind !== "error" && kind !== "aborted" && kind !== "blocked" && kind !== "max-tokens") return;
    vessels.delete(id3);
    if (recent.size >= 256) recent.delete(recent.keys().next().value);
    recent.set(id3, { seq: event.seq, turn, ended: now });
    if (kind !== "aborted") {
      onResult?.(id3, kind === "completed" ? "done" : kind, event.time);
      flash = { state: kind === "completed" ? "done" : "failed", since: event.time };
    }
  }
  function status(now = Date.now()) {
    if (!ordinal(now)) return idlePort();
    prune(now);
    const count3 = vessels.size;
    let first = Infinity, waiting = Infinity;
    for (const ship of vessels.values()) {
      first = Math.min(first, ship.since);
      for (const at of ship.waiting.values()) if (now >= at) waiting = Math.min(waiting, at);
    }
    if (waiting !== Infinity) return { state: "approval", count: count3, since: waiting };
    if (flash) return { state: flash.state, count: count3, since: flash.since };
    return count3 ? { state: "working", count: count3, since: first } : idlePort();
  }
  function pending(now = Date.now()) {
    prune(now);
    const waiting = [];
    for (const [id3, ship] of vessels) {
      for (const at of ship.waiting.values()) if (now >= at) {
        waiting.push(id3);
        break;
      }
    }
    return { count: waiting.length, unique: waiting.length === 1 ? waiting[0] : !waiting.length && vessels.size === 1 ? vessels.keys().next().value : void 0 };
  }
  return { observe, status, pending, clear() {
    vessels.clear();
    recent.clear();
    flash = void 0;
  } };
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
  const [name3, enName, price] = goods[key];
  const item = { id: partnerProduct(key), name: name3, enName, price, category: "regular", slot: "partner", description: name3, enDescription: enName };
  if (!isPersonaOutfit(key)) return item;
  const prefix = outfitPersona(key) + " \xB7 ";
  return { ...item, name: prefix + name3, enName: prefix + enName, badgeId: outfitBadge(key) };
});
function ownsKit(owned, x) {
  return [x.collar, x.toy].every((id3) => id3 === "none" || owned.includes(partnerProduct(id3)));
}

// src/partner-setup.ts
import { execFile, execFileSync, spawn } from "node:child_process";
import { createHash as createHash3 } from "node:crypto";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import { chmod, mkdir, mkdtemp, readFile as readFile2, rename, rm, writeFile } from "node:fs/promises";
import { homedir, release } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
var PreparationError = class extends Error {
  issue;
  constructor(issue) {
    super(issue);
    this.issue = issue;
  }
};
var checksum = (data) => createHash3("sha256").update(data).digest("hex");
var valid = (digest) => typeof digest === "string" && /^[a-f0-9]{64}$/.test(digest);
var name = "WhaleTrailCompanion";
var id = "com.whaletrail.companion";
var xcrun = "/usr/bin/xcrun";
var codesign = "/usr/bin/codesign";
var run = promisify(execFile);
var swift = ["WindowModel.swift", "Companion.swift", "main.swift"];
var info = `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Whale Trail</string>
<key>CFBundleIdentifier</key><string>${id}</string>
<key>CFBundleExecutable</key><string>${name}</string>
<key>LSUIElement</key><true/>
<key>LSMinimumSystemVersion</key><string>12.0</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>`;
function privatePath(path, directory = false) {
  const s = lstatSync(path);
  if (s.uid !== process.getuid?.() || (s.mode & 18) !== 0 || s.isSymbolicLink() || (directory ? !s.isDirectory() : !s.isFile())) throw new PreparationError("integrity");
}
var defaults = {
  home: homedir(),
  lib: fileURLToPath(new URL("../lib/", import.meta.url)),
  digest: true ? "ffcaa2eb0153ec595de1d2135b32e4b6552b1f33d29a081e90526eda62270ccc" : "",
  page: true ? "38a0b90fa916a919d46d778849614135101b03cf4bcaf8da3ac6120c98a0f6b5" : "",
  supported: process.platform === "darwin" && Number(release().split(".")[0]) >= 21 && ["arm64", "x64"].includes(process.arch)
};
function macBridge({ home, lib, digest, page, supported } = defaults) {
  const env = { HOME: home, PATH: "/usr/bin:/bin", LANG: "en_US.UTF-8" };
  const base = join(home, ".dsh-whale-trail"), root = join(base, "companion");
  const source = join(lib, "companion-source.json"), manual = join(lib, "desktop-manifest.json");
  const receipt = join(root, "local-" + process.arch + "-" + digest + ".json");
  let issue;
  function checkPlatform() {
    if (!supported) throw new PreparationError("platform");
    if (!valid(digest) || !valid(page) || !existsSync(source)) throw new PreparationError("package");
  }
  function lookup(verify) {
    checkPlatform();
    const local = existsSync(receipt);
    if (!local && !existsSync(manual)) return;
    const path = local ? receipt : manual;
    privatePath(path);
    const stamp = JSON.parse(readFileSync(path, "utf8"));
    if (!local && stamp.source !== digest) return;
    if (!valid(stamp.native) || stamp.page !== page || stamp.source !== digest) throw new PreparationError("integrity");
    if (local && !/^prepared-[a-zA-Z0-9]{6}$/.test(stamp.folder)) throw new PreparationError("integrity");
    const folder = join(root, local ? stamp.folder : stamp.native.slice(0, 16) + "-" + page.slice(0, 16));
    for (const parent of [base, root, folder]) privatePath(parent, true);
    const binary = join(folder, name);
    for (const [path2, sum] of [[binary, stamp.native], [join(folder, "index.html"), page]]) {
      privatePath(path2);
      if (verify && checksum(readFileSync(path2)) !== sum) throw new PreparationError("integrity");
    }
    if (verify) execFileSync(
      codesign,
      ["--verify", "--strict", "--all-architectures", binary],
      { cwd: home, env, timeout: 5e3, stdio: "ignore", shell: false }
    );
    return binary;
  }
  async function prepare(signal) {
    checkPlatform();
    let stage = "", folder = "", installed = false;
    let phase = "package";
    try {
      const archive = await readFile2(source);
      if (checksum(archive) !== digest) throw new PreparationError("package");
      const files = JSON.parse(archive.toString());
      if (checksum(files["index.html"]) !== page) throw new PreparationError("package");
      phase = "tools";
      const options = { signal, env, cwd: home, timeout: 12e3, shell: false };
      await run("/usr/bin/xcode-select", ["-p"], options);
      await run(xcrun, ["--find", "swiftc"], options);
      const sdk = (await run(xcrun, ["--sdk", "macosx", "--show-sdk-path"], options)).stdout.trim();
      if (!sdk.startsWith("/")) throw new PreparationError("tools");
      phase = "integrity";
      for (const parent of [base, root]) {
        await mkdir(parent, { recursive: true, mode: 448 });
        privatePath(parent, true);
      }
      phase = "build";
      stage = await mkdtemp(join(root, ".building-"));
      for (const file of swift) await writeFile(join(stage, file), files[file], { mode: 384, flag: "wx" });
      await writeFile(join(stage, "EmbeddedInfo.xml"), info, { mode: 384, flag: "wx" });
      folder = await mkdtemp(join(root, "prepared-"));
      const binary = join(folder, name);
      const target = (process.arch === "arm64" ? "arm64" : "x86_64") + "-apple-macos12.0";
      await run(
        xcrun,
        [
          "swiftc",
          "-swift-version",
          "5",
          "-sdk",
          sdk,
          "-module-name",
          name,
          "-target",
          target,
          "-Osize",
          "-whole-module-optimization",
          "-module-cache-path",
          join(stage, "modules"),
          ...swift,
          ...["-sectcreate", "__TEXT", "__info_plist", "EmbeddedInfo.xml"].flatMap((arg) => ["-Xlinker", arg]),
          "-o",
          binary
        ],
        { ...options, cwd: stage, timeout: 18e4 }
      );
      await writeFile(join(folder, "index.html"), files["index.html"], { mode: 384, flag: "wx" });
      await run(codesign, ["--force", "--sign", "-", "--identifier", id, "--timestamp=none", binary], options);
      await chmod(binary, 448);
      phase = "integrity";
      await run(codesign, ["--verify", "--strict", binary], options);
      const native = checksum(await readFile2(binary));
      const stamp = { native, source: digest, page, folder: basename(folder) };
      await writeFile(join(stage, "receipt.json"), JSON.stringify(stamp), { mode: 384, flag: "wx" });
      signal.throwIfAborted();
      await rename(join(stage, "receipt.json"), receipt);
      installed = true;
      issue = void 0;
    } catch (error) {
      if (signal.aborted) throw new PreparationError(phase);
      issue = error instanceof PreparationError ? error.issue : phase;
      throw new PreparationError(issue);
    } finally {
      if (stage) await rm(stage, { recursive: true, force: true }).catch(() => {
      });
      if (folder && !installed) await rm(folder, { recursive: true, force: true }).catch(() => {
      });
    }
  }
  return {
    available() {
      if (issue === "integrity") return false;
      try {
        return !!lookup(false);
      } catch (error) {
        issue = error instanceof PreparationError ? error.issue : "integrity";
        return false;
      }
    },
    setup() {
      return issue ?? "ready";
    },
    prepare,
    launch() {
      let binary;
      try {
        binary = lookup(true);
      } catch (error) {
        issue = error instanceof PreparationError ? error.issue : "integrity";
        throw new PreparationError(issue);
      }
      if (!binary) throw new PreparationError("build");
      return spawn(binary, [], { env, cwd: home, stdio: "pipe", shell: false });
    }
  };
}

// src/partner-reminders.ts
var minute = 6e4;
var validTime = (at) => typeof at === "number" && Number.isSafeInteger(at) && at > 0 && at <= 864e13;
function minuteOfDay(value) {
  if (!value || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return;
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}
function quiet(settings, now) {
  if (validTime(settings.mutedUntil) && now < settings.mutedUntil) return true;
  if (settings.quiet === false) return false;
  const start = minuteOfDay(settings.quietStart), end = minuteOfDay(settings.quietEnd);
  if (start === void 0 || end === void 0 || start === end) return false;
  const local = new Date(now);
  const t = local.getHours() * 60 + local.getMinutes();
  return start < end ? t >= start && t < end : t >= start || t < end;
}
var interval = 1e4;
var expiry = 4e4;
var priorities = ["approval", "focus", "offwork", "done"];
function createReminders() {
  const waiting = /* @__PURE__ */ new Map();
  const snoozed = /* @__PURE__ */ new Map();
  const consumed = { focus: 0, offwork: 0 };
  let mutedUntil = 0, shownAt = -Infinity, active;
  function tick(settings, now = Date.now(), signal) {
    if (!validTime(now)) return;
    function add(kind, source) {
      if (source > now || now - source > expiry || waiting.has(kind) || snoozed.has(kind)) return;
      if (kind !== "done" && active?.kind === kind && now - shownAt < interval) return;
      waiting.set(kind, { kind, at: source, source });
    }
    function schedule(kind, at) {
      if (!validTime(at) || at > now || at === consumed[kind]) return;
      consumed[kind] = at;
      if (at >= mutedUntil && !quiet(settings, at)) add(kind, at);
    }
    const enabled = (n) => {
      if (n.kind === "focus") return !!settings.focusAt && n.source === settings.focusAt;
      if (n.kind === "offwork") return settings.offwork !== false && !!settings.offworkAt?.length;
      return settings.agent === true;
    };
    for (const [kind, n] of waiting) if (!enabled(n) || now < n.at || now - n.at > expiry) waiting.delete(kind);
    for (const [kind, n] of snoozed) {
      if (!enabled(n) || now - n.at > expiry) snoozed.delete(kind);
      else if (now >= n.at) {
        snoozed.delete(kind);
        if (!quiet(settings, n.at)) waiting.set(kind, n);
      }
    }
    schedule("focus", settings.focusAt);
    const due = settings.offwork === false ? void 0 : settings.offworkAt?.reduce((last, at) => validTime(at) && at <= now ? Math.max(at, last) : last, 0);
    schedule("offwork", due);
    if (settings.agent === true && (signal === "approval" || signal === "done")) add(signal, now);
    if (now < mutedUntil || quiet(settings, now)) {
      waiting.clear();
      active = void 0;
      return;
    }
    if (now >= shownAt && now - shownAt < interval) return;
    for (const kind of priorities) {
      const notice = waiting.get(kind);
      if (notice) {
        waiting.delete(kind);
        active = notice;
        shownAt = now;
        return kind;
      }
    }
  }
  return {
    tick,
    snooze(now = Date.now()) {
      if (!active || now < shownAt || now - shownAt > expiry) return;
      const at = now + 5 * minute;
      waiting.delete(active.kind);
      snoozed.set(active.kind, { ...active, at });
      active = void 0;
      return at;
    },
    mute(now = Date.now()) {
      const d = new Date(now);
      mutedUntil = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
      waiting.clear();
      snoozed.clear();
      active = void 0;
      return mutedUntil;
    },
    unmute() {
      mutedUntil = 0;
    },
    resultsSnoozed() {
      return snoozed.has("done");
    },
    discardResults() {
      waiting.delete("done");
      snoozed.delete("done");
      if (active?.kind === "done") active = void 0;
    },
    settled() {
      waiting.delete("approval");
      snoozed.delete("approval");
      if (active?.kind === "approval") active = void 0;
    },
    clear() {
      waiting.clear();
      snoozed.clear();
      active = void 0;
      mutedUntil = consumed.focus = consumed.offwork = 0;
      shownAt = -Infinity;
    }
  };
}
var record = (value) => value !== null && typeof value === "object" ? value : void 0;
var isSequence = (n) => Number.isSafeInteger(n) && n >= 0;
function live(session, event, now) {
  return !!session.id && !!session.header && session.header.origin === void 0 && session.header.parentSession === void 0 && (session.header.delegationDepth ?? 0) === 0 && isSequence(event.seq) && isSequence(session.inheritedEventCount) && isSequence(session.firstLiveSeq ?? 0) && event.seq >= Math.max(session.inheritedEventCount, session.firstLiveSeq ?? 0) && validTime(event.time) && event.time <= now && now - event.time <= 1e4;
}
function agentSignal(session, event, now = Date.now()) {
  if (!live(session, event, now)) return;
  const data = record(event.data);
  if (event.type === "turn/end" && typeof data?.turn === "number" && isSequence(data.turn) && record(data.reason)?.kind === "completed") return "done";
  if (event.type === "approval/asked" && typeof data?.id === "string" && data.id.length > 0) return "approval";
}
function createAgentMonitor(notify, settled, onResult) {
  const timers = /* @__PURE__ */ new Set(), announced = /* @__PURE__ */ new Set();
  let states = /* @__PURE__ */ new WeakMap();
  function cancel(state, id3) {
    const timer = state.requests.get(id3);
    if (timer === void 0) return;
    if (timers.delete(timer)) clearTimeout(timer);
    state.requests.delete(id3);
    if (announced.delete(timer) && !announced.size) settled?.();
  }
  function observe(session, event) {
    if (event.type !== "turn/end" && event.type !== "approval/asked" && event.type !== "approval/decided") return;
    const now = Date.now();
    if (!live(session, event, now)) return;
    let state = states.get(session);
    if (!state) {
      state = { seq: -1, requests: /* @__PURE__ */ new Map() };
      states.set(session, state);
    }
    if (event.seq <= state.seq) return;
    state.seq = event.seq;
    if (event.type === "turn/end") for (const id4 of state.requests.keys()) cancel(state, id4);
    if (onResult && event.type === "turn/end") {
      const data = record(event.data), outcome = record(data?.reason)?.kind;
      if (typeof data?.turn === "number" && isSequence(data.turn) && data.turn > 0 && (outcome === "completed" || outcome === "error" || outcome === "blocked" || outcome === "max-tokens")) onResult(outcome === "completed");
      return;
    }
    const kind = agentSignal(session, event, now);
    if (kind === "done") {
      notify(kind);
      return;
    }
    const id3 = record(event.data)?.id;
    if (typeof id3 !== "string") return;
    cancel(state, id3);
    if (kind !== "approval") return;
    const at = event.time;
    const timer = setTimeout(() => {
      timers.delete(timer);
      const age = Date.now() - at;
      if (age < 0 || age > 1e4) {
        state.requests.delete(id3);
        return;
      }
      announced.add(timer);
      notify("approval");
    }, 1500);
    timers.add(timer);
    state.requests.set(id3, timer);
  }
  return {
    observe,
    clear() {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      states = /* @__PURE__ */ new WeakMap();
      if (announced.size) {
        announced.clear();
        settled?.();
      }
    }
  };
}

// src/partner.ts
var dailyOutfits = ["auto", "base", "rain", "researcher", "captain", "coffee", "beach", "polar", "astro", "spring", "winter", "star", "surf", "sakura", "pearl", "navigator"];
var outfits = [...dailyOutfits, ...personaOutfits];
function wardrobe(earned, owned = [], progress) {
  const old = {
    winter: owned.includes("c4-lighthouse") || earned.some((b) => b.id.startsWith("festival.winter-solstice.")),
    star: owned.includes("astrolabe") || earned.some((b) => b.id.startsWith("festival.new-year."))
  };
  const has = (id3) => earned.some((b) => b.id === id3);
  const active = (months) => progress?.dates.some((d) => months.includes(d.slice(5, 7))) ?? false;
  return {
    ...old,
    owned,
    days: progress?.days ?? 0,
    researcher: (progress?.chapters ?? 0) >= 3,
    captain: has("dialogues.100"),
    pearl: (progress?.days ?? 0) >= 100,
    navigator: (progress?.days ?? 0) >= 270,
    beach: active(["06", "07", "08"]),
    polar: active(["12", "01", "02"]),
    spring: earned.some((b) => b.id.startsWith("festival.spring.")),
    coffee: owned.includes(partnerProduct("coffee")),
    surf: owned.includes(partnerProduct("surf")),
    sakura: owned.includes(partnerProduct("sakura"))
  };
}
function canWear(style, closet, rare = false) {
  if (isPersonaOutfit(style)) return !!closet.owned?.includes(partnerProduct(style));
  return style === "auto" || style === "base" || style === "rain" || (style === "astro" ? rare : !!closet[style]);
}
function accessory(style, sky, festival) {
  if (style === "base") return;
  if (style !== "auto") return style;
  if (festival === "countdown" || festival === "new-year") return "star";
  if (festival === "winter-solstice") return "winter";
  if (festival) return festival;
  if (sky === "rain" || sky === "snow") return sky;
}
var partnerActions = ["motion", "status", "prepare", "take", "invite", "configure", "back", "water", "hide", "show", "wave", "cuddle", "play", "test", "mute", "unmute", "snooze"];
function preferencesOf(c) {
  const { size, locked, passthrough, topmost, outfit, coat, collar, toy, port, offwork, agent, quiet: quiet2, quietStart, quietEnd } = c;
  return { size, locked, passthrough, topmost, outfit, coat, collar, toy, port, offwork, agent, quiet: quiet2, quietStart, quietEnd };
}

// src/pixel/weather-art.ts
var tau = Math.PI * 2;

// src/pixel/weather.ts
function resolveWeather(mode, now, period) {
  if (mode !== "auto") return mode;
  const h = now.getHours(), month = now.getMonth();
  const night = period && period !== "auto" ? period === "night" : h >= 19 || h < 5;
  const cold = month === 11 || month < 2;
  const warm = month >= 4 && month < 9;
  let seed = (((now.getFullYear() * 12 + month) * 31 + now.getDate()) * 24 + h) * 3 + Math.floor(now.getMinutes() / 20);
  seed = Math.imul(seed ^ seed >>> 16, 2146121005);
  seed = Math.imul(seed ^ seed >>> 15, 2221713035);
  const chance = ((seed ^ seed >>> 16) >>> 0) / 4294967296;
  if (night) {
    if (chance < 0.035) return "whales";
    if (chance < 0.105) return "meteor";
    if (chance < (cold ? 0.215 : 0.154)) return "aurora";
    if (chance < (cold ? 0.27 : warm ? 0.306 : 0.238)) return "plankton";
  }
  if (chance >= 0.31 && chance < (warm ? 0.395 : 0.352)) return "bloom";
  if (cold && chance >= 0.36 && chance < 0.52) return "snow";
  if (chance >= 0.52 && chance < (warm ? 0.7 : 0.64)) return "rain";
  if (chance >= 0.7 && chance < 0.865) return "overcast";
  return "clear";
}

// assets/calendar-2026.json
var calendar_2026_default = {
  version: "CN-GLOBAL-2026-v2",
  timezone: "Asia/Shanghai",
  source: "https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2026.pdf",
  sources: [
    "https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2026.pdf",
    "https://www.un.org/en/observances/list-days-weeks",
    "https://www.unesco.org/en/days/world-book-and-copyright",
    "https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/"
  ],
  verified: "2026-10-21",
  dates: {
    "new-year": "2026-01-01",
    spring: "2026-02-17",
    "dragon-boat": "2026-06-19",
    "mid-autumn": "2026-09-25",
    "national-day-cn": "2026-10-01",
    "programmer-day": "2026-10-24",
    laba: "2026-01-26",
    valentine: "2026-02-14",
    "new-year-eve": "2026-02-16",
    lantern: "2026-03-03",
    "womens-day": "2026-03-08",
    qingming: "2026-04-05",
    "earth-day": "2026-04-22",
    "book-day": "2026-04-23",
    "labour-day": "2026-05-01",
    "childrens-day": "2026-06-01",
    "oceans-day": "2026-06-08",
    qixi: "2026-08-19",
    "ghost-festival": "2026-08-27",
    "double-ninth": "2026-10-18",
    halloween: "2026-10-31",
    thanksgiving: "2026-11-26",
    "winter-solstice": "2026-12-22",
    christmas: "2026-12-25"
  },
  names: {
    "new-year": "\u5143\u65E6",
    spring: "\u6625\u8282\uFF08\u6B63\u6708\u521D\u4E00\uFF09",
    "dragon-boat": "\u7AEF\u5348\uFF08\u4E94\u6708\u521D\u4E94\uFF09",
    "mid-autumn": "\u4E2D\u79CB\uFF08\u516B\u6708\u5341\u4E94\uFF09",
    "national-day-cn": "\u56FD\u5E86\u8282",
    "programmer-day": "\u7A0B\u5E8F\u5458\u8282\uFF0810\u670824\u65E5\uFF09",
    laba: "\u814A\u516B\uFF08\u814A\u6708\u521D\u516B\uFF09",
    valentine: "\u60C5\u4EBA\u8282\uFF082\u670814\u65E5\uFF09",
    "new-year-eve": "\u9664\u5915",
    lantern: "\u5143\u5BB5\uFF08\u6B63\u6708\u5341\u4E94\uFF09",
    "womens-day": "\u56FD\u9645\u5987\u5973\u8282",
    qingming: "\u6E05\u660E",
    "earth-day": "\u4E16\u754C\u5730\u7403\u65E5",
    "book-day": "\u4E16\u754C\u8BFB\u4E66\u65E5",
    "labour-day": "\u52B3\u52A8\u8282\uFF085\u67081\u65E5\uFF09",
    "childrens-day": "\u513F\u7AE5\u8282\uFF08\u4E2D\u56FD\uFF0C6\u67081\u65E5\uFF09",
    "oceans-day": "\u4E16\u754C\u6D77\u6D0B\u65E5",
    qixi: "\u4E03\u5915\uFF08\u4E03\u6708\u521D\u4E03\uFF09",
    "ghost-festival": "\u4E2D\u5143\uFF08\u4E03\u6708\u5341\u4E94\uFF09",
    "double-ninth": "\u91CD\u9633\uFF08\u4E5D\u6708\u521D\u4E5D\uFF09",
    halloween: "\u4E07\u5723\u8282\u524D\u591C\uFF0810\u670831\u65E5\uFF09",
    thanksgiving: "\u611F\u6069\u8282\uFF08\u7F8E\u56FD\uFF09",
    "winter-solstice": "\u51AC\u81F3",
    christmas: "\u5723\u8BDE\u8282"
  }
};

// assets/calendar-2027.json
var calendar_2027_default = {
  version: "CN-GLOBAL-2027-v1",
  timezone: "Asia/Shanghai",
  source: "https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2027.pdf",
  sources: [
    "https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2027.pdf",
    "https://www.un.org/en/observances/list-days-weeks",
    "https://www.unesco.org/en/days/world-book-and-copyright",
    "https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/",
    "https://www.labour.gov.hk/chs/news/latest_holidays2027.htm"
  ],
  verified: "2026-12-02",
  dates: {
    "new-year": "2027-01-01",
    laba: "2027-01-15",
    "new-year-eve": "2027-02-05",
    spring: "2027-02-06",
    valentine: "2027-02-14",
    lantern: "2027-02-20",
    "womens-day": "2027-03-08",
    qingming: "2027-04-05",
    "earth-day": "2027-04-22",
    "book-day": "2027-04-23",
    "labour-day": "2027-05-01",
    "childrens-day": "2027-06-01",
    "oceans-day": "2027-06-08",
    "dragon-boat": "2027-06-09",
    qixi: "2027-08-08",
    "ghost-festival": "2027-08-16",
    "mid-autumn": "2027-09-15",
    "national-day-cn": "2027-10-01",
    "double-ninth": "2027-10-08",
    "programmer-day": "2027-10-24",
    halloween: "2027-10-31",
    thanksgiving: "2027-11-25",
    "winter-solstice": "2027-12-22",
    christmas: "2027-12-25"
  },
  names: {
    "new-year": "\u5143\u65E6",
    spring: "\u6625\u8282\uFF08\u6B63\u6708\u521D\u4E00\uFF09",
    "dragon-boat": "\u7AEF\u5348\uFF08\u4E94\u6708\u521D\u4E94\uFF09",
    "mid-autumn": "\u4E2D\u79CB\uFF08\u516B\u6708\u5341\u4E94\uFF09",
    "national-day-cn": "\u56FD\u5E86\u8282",
    "programmer-day": "\u7A0B\u5E8F\u5458\u8282\uFF0810\u670824\u65E5\uFF09",
    laba: "\u814A\u516B\uFF08\u814A\u6708\u521D\u516B\uFF09",
    valentine: "\u60C5\u4EBA\u8282\uFF082\u670814\u65E5\uFF09",
    "new-year-eve": "\u9664\u5915",
    lantern: "\u5143\u5BB5\uFF08\u6B63\u6708\u5341\u4E94\uFF09",
    "womens-day": "\u56FD\u9645\u5987\u5973\u8282",
    qingming: "\u6E05\u660E",
    "earth-day": "\u4E16\u754C\u5730\u7403\u65E5",
    "book-day": "\u4E16\u754C\u8BFB\u4E66\u65E5",
    "labour-day": "\u52B3\u52A8\u8282\uFF085\u67081\u65E5\uFF09",
    "childrens-day": "\u513F\u7AE5\u8282\uFF08\u4E2D\u56FD\uFF0C6\u67081\u65E5\uFF09",
    "oceans-day": "\u4E16\u754C\u6D77\u6D0B\u65E5",
    qixi: "\u4E03\u5915\uFF08\u4E03\u6708\u521D\u4E03\uFF09",
    "ghost-festival": "\u4E2D\u5143\uFF08\u4E03\u6708\u5341\u4E94\uFF09",
    "double-ninth": "\u91CD\u9633\uFF08\u4E5D\u6708\u521D\u4E5D\uFF09",
    halloween: "\u4E07\u5723\u8282\u524D\u591C\uFF0810\u670831\u65E5\uFF09",
    thanksgiving: "\u611F\u6069\u8282\uFF08\u7F8E\u56FD\uFF09",
    "winter-solstice": "\u51AC\u81F3",
    christmas: "\u5723\u8BDE\u8282"
  }
};

// src/client/seasons.ts
var skies = {
  auto: ["\u81EA\u52A8\u5929\u6C14", "Automatic"],
  clear: ["\u6674\u6717", "Sunlight"],
  overcast: ["\u9634\u5929", "Overcast"],
  rain: ["\u6D77\u9762\u964D\u96E8", "Rain"],
  snow: ["\u6D77\u4E0A\u843D\u96EA", "Snow"],
  aurora: ["\u7D2B\u8272\u6781\u5149", "Aurora"],
  meteor: ["\u6D41\u661F\u96E8", "Meteor shower"],
  plankton: ["\u84DD\u773C\u6CEA", "Blue tears"],
  bloom: ["\u6D6E\u6E38\u751F\u7269\u6F6E", "Plankton bloom"],
  whales: ["\u6708\u5149\u9CB8\u7FA4", "Moonlit whales"],
  off: ["\u5173\u95ED\u5929\u6C14", "Off"]
};
var festivals2 = {
  "winter-solstice": ["\u51AC\u81F3\u6696\u822A", "Winter solstice"],
  christmas: ["\u9CB8\u94C3\u53EE\u5F53", "Christmas"],
  countdown: ["\u8DE8\u5E74\u591C", "Midnight crossing"],
  "new-year": ["\u521D\u706F\u7167\u6D77", "New year"],
  "new-year-eve": ["\u9664\u5915\u706F\u706B", "Lunar New Year\u2019s Eve"],
  spring: ["\u9192\u72EE\u8E0F\u6D6A", "Spring Festival"]
};
var dates = /* @__PURE__ */ new Map();
for (const calendar of [calendar_2026_default, calendar_2027_default]) {
  for (const key of Object.keys(festivals2)) {
    const date = key === "countdown" ? calendar.dates["new-year"].slice(0, 4) + "-12-31" : calendar.dates[key];
    dates.set(date, key);
  }
}
var clocks = /* @__PURE__ */ new Map();
function wallClock(timezone = "Asia/Shanghai", now = /* @__PURE__ */ new Date()) {
  let clock = clocks.get(timezone);
  if (!clock) {
    try {
      clock = new Intl.DateTimeFormat("sv-SE", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    } catch {
      return new Date(now);
    }
    clocks.set(timezone, clock);
  }
  const p = Object.fromEntries(clock.formatToParts(now).map((v) => [v.type, Number(v.value)]));
  return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second, now.getMilliseconds());
}
function festivalToday(timezone, now = /* @__PURE__ */ new Date()) {
  const d = wallClock(timezone, now);
  const key = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  return dates.get(key);
}

// src/partner-host.ts
var PartnerHost = class {
  constructor(profile, zone, closet, bridge = macBridge()) {
    this.profile = profile;
    this.zone = zone;
    this.closet = closet;
    this.bridge = bridge;
  }
  child;
  preparing;
  config;
  state = "home";
  sequence = 0;
  reason;
  returned;
  focusAt = 0;
  mutedUntil = 0;
  visits = {};
  timer;
  launchTimer;
  reminders = createReminders();
  batch;
  lastBatch;
  agent = createAgentMonitor((kind) => this.tick(kind), () => this.reminders.settled(), (completed) => {
    const now = Date.now();
    if (!this.config || quiet(this.reminderSettings(), now)) return;
    if (this.lastBatch && this.reminders.resultsSnoozed()) {
      if (completed) this.lastBatch.done++;
      else this.lastBatch.failed++;
      return;
    }
    if (!this.batch || now < this.batch.at || now - this.batch.at > 4e4) this.batch = { at: now, ready: false, done: 0, failed: 0 };
    if (completed) this.batch.done++;
    else this.batch.failed++;
  });
  lastSky = -1;
  work = createWorkLog();
  port = createPort(this.work.record);
  lastPort = "";
  tracking = false;
  days = 0;
  event;
  badgeCount;
  residents;
  progress(days, badges, residents) {
    let kind;
    if (this.badgeCount !== void 0 && badges > this.badgeCount) kind = "badge";
    this.badgeCount = badges;
    if (residents) {
      if (!kind && this.residents && residents.some((id3) => !this.residents.includes(id3))) kind = "fish";
      this.residents = residents.slice();
    }
    if (kind) {
      this.event = { kind, at: Date.now() };
      if (this.state === "desktop") this.send({ type: "daily", kind });
    }
    if (this.days !== days) {
      this.days = days;
      this.sync();
    }
  }
  signal() {
    const port = this.tracking ? this.port.status() : void 0;
    const pending = this.tracking ? this.port.pending() : void 0;
    const waiting = pending?.count ?? 0;
    const key = JSON.stringify([port, waiting, pending?.unique]);
    if (this.lastPort !== key && this.state === "desktop") {
      this.send({ type: "port", port: port ?? null, waiting });
      this.lastPort = key;
    }
    return port;
  }
  observe(...args) {
    if (this.tracking) this.port.observe(...args);
    if (this.state === "desktop" && this.config?.agent) this.agent.observe(...args);
  }
  status() {
    const available = !!this.child || !this.preparing && this.bridge.available();
    const setup = this.preparing ? "building" : !available ? this.bridge.setup?.() : void 0;
    return {
      profile: this.profile,
      available,
      days: this.days,
      ...setup && setup !== "platform" ? { setup } : {},
      ...this.tracking ? { port: this.signal(), work: this.work.snapshot(this.port.pending().count) } : {},
      ...this.event && Date.now() - this.event.at < 2e4 ? { event: this.event } : {},
      state: this.state,
      sequence: this.sequence,
      visits: { ...this.visits },
      ...this.config && this.child ? { settings: preferencesOf(this.config) } : {},
      ...this.focusAt > Date.now() ? { focusAt: this.focusAt } : {},
      ...this.mutedUntil > Date.now() ? { mutedUntil: this.mutedUntil } : {},
      ...this.returned ? { returned: this.returned } : {},
      ...this.preparing ? {} : setup === "platform" ? { reason: "platform" } : this.reason ? { reason: this.reason } : !available ? { reason: process.platform === "darwin" ? "missing" : "platform" } : {}
    };
  }
  send(message) {
    if (this.child?.stdin.writable) this.child.stdin.write(JSON.stringify(message) + "\n");
  }
  sync() {
    const c = this.config;
    if (!c || !this.child) return;
    const sky = resolveWeather(c.sky, /* @__PURE__ */ new Date(), c.lighting);
    const gift = accessory(c.outfit, sky, c.seasonal ? festivalToday(this.zone) : void 0);
    const { size, locked, passthrough, topmost, english, reduced } = c;
    this.send({
      type: "config",
      size,
      locked,
      passthrough,
      topmost,
      english,
      reduced,
      hidden: this.state === "hidden",
      outfit: gift ?? "base",
      daily: { coat: c.coat, collar: c.collar, toy: c.toy, days: this.days }
    });
    if (this.tracking || this.lastPort) this.signal();
    this.lastSky = Math.floor(Date.now() / 6e4);
  }
  reminderSettings() {
    const c = this.config;
    return {
      focusAt: this.focusAt,
      agent: c.agent,
      mutedUntil: this.mutedUntil,
      offworkAt: c.offwork ? c.offworkAt : [],
      ...c.quiet ? { quietStart: c.quietStart, quietEnd: c.quietEnd } : {}
    };
  }
  clearAlerts() {
    this.agent.clear();
    this.batch = this.lastBatch = void 0;
    this.reminders.settled();
    this.reminders.discardResults();
  }
  tick(signal) {
    const c = this.config;
    if (this.state !== "desktop" || !c) return;
    const now = Date.now();
    if (this.tracking) this.signal();
    if (this.lastSky !== Math.floor(now / 6e4)) this.sync();
    const settings = this.reminderSettings();
    if (!c.agent || quiet(settings, now) || this.batch && (now < this.batch.at || now - this.batch.at > 4e4)) {
      this.batch = this.lastBatch = void 0;
      this.reminders.discardResults();
    }
    if (this.batch && this.lastBatch && this.reminders.resultsSnoozed()) {
      this.lastBatch.done += this.batch.done;
      this.lastBatch.failed += this.batch.failed;
      this.batch = void 0;
    }
    if (!signal && this.batch && !this.batch.ready && now - this.batch.at >= 2400) {
      this.batch.ready = true;
      signal = "done";
    }
    const alarm = this.reminders.tick(settings, now, signal);
    if (alarm === "done") {
      if (this.batch?.ready) {
        const { done, failed } = this.batch;
        this.lastBatch = { done, failed };
        this.batch = void 0;
      }
      const totals = this.lastBatch;
      if (totals) this.send({ type: "notice", kind: alarm, ...totals.failed || totals.done > 1 ? totals : {} });
    } else if (alarm) this.send({ type: "notice", kind: alarm });
  }
  line(raw) {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (!msg || typeof msg !== "object" || !this.config) return;
    if (msg.type === "ready" && this.state === "starting") {
      clearTimeout(this.launchTimer);
      this.state = "desktop";
      this.sequence++;
      this.sync();
      this.timer = setInterval(() => this.tick(), 1e3);
      this.timer.unref();
      return;
    }
    if (msg.type === "life" && this.state === "desktop") {
      if (["react", "held", "play", "follow"].includes(msg.kind)) {
        this.visits[msg.kind] ??= Date.now();
      }
      return;
    }
    if (msg.type !== "command") return;
    const c = this.config;
    switch (msg.kind) {
      case "review":
      case "handoff":
        if (this.state === "desktop" && this.tracking) {
          const signal = this.port.status(), pending = this.port.pending();
          this.work.handoff(signal, msg.kind === "handoff" && this.lastPort === JSON.stringify([signal, pending.count, pending.unique]) ? pending.unique : void 0);
        }
        return;
      case "back":
      case "hide":
      case "show":
      case "mute":
      case "snooze":
        this.request(msg.kind);
        return;
      case "small":
        c.size = 1;
        break;
      case "medium":
        c.size = 2;
        break;
      case "large":
        c.size = 3;
        break;
      case "pass":
        c.passthrough = !c.passthrough;
        break;
      case "lock":
        c.locked = !c.locked;
        break;
      case "top":
        c.topmost = !c.topmost;
        break;
      default:
        return;
    }
    this.sequence++;
    this.sync();
  }
  prepare() {
    if (this.preparing || this.child) return;
    if (this.bridge.available()) {
      this.start();
      return;
    }
    if (!this.bridge.prepare) {
      this.stop("missing");
      return;
    }
    this.returned = void 0;
    this.reason = void 0;
    this.state = "starting";
    this.sequence++;
    const attempt = this.preparing = new AbortController();
    void this.bridge.prepare(attempt.signal).then(() => {
      if (this.preparing !== attempt) return;
      this.preparing = void 0;
      this.start();
    }, () => {
      if (this.preparing === attempt) this.stop("launch");
    });
  }
  start() {
    if (this.child || this.preparing) return;
    this.returned = void 0;
    this.reason = void 0;
    this.state = "starting";
    this.sequence++;
    let child;
    try {
      child = this.bridge.launch();
    } catch {
      this.stop("launch");
      return;
    }
    this.child = child;
    const failure = () => {
      if (child === this.child) this.stop(this.state === "starting" ? "launch" : "disconnected");
    };
    child.on("error", failure);
    child.once("exit", failure);
    child.once("close", failure);
    child.stdout.once("end", failure);
    child.stdin.on("error", failure);
    child.stdout.on("error", failure);
    child.stderr.resume();
    let buffer = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (part) => {
      if (child !== this.child) return;
      buffer += part;
      if (buffer.length > 16384) {
        failure();
        return;
      }
      let end;
      while ((end = buffer.indexOf("\n")) !== -1 && this.child === child) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 1);
        this.line(line);
      }
    });
    this.launchTimer = setTimeout(failure, 1e4);
    this.launchTimer.unref();
    this.sync();
  }
  stop(reason) {
    this.preparing?.abort();
    this.preparing = void 0;
    this.clearAlerts();
    this.work.take();
    this.reminders.clear();
    clearInterval(this.timer);
    clearTimeout(this.launchTimer);
    const child = this.child;
    this.state = reason ? "failed" : "home";
    this.reason = reason;
    this.sequence++;
    this.focusAt = 0;
    if (child) {
      this.send({ type: "quit" });
      this.child = void 0;
      child.stdin.end();
      const fallback = setTimeout(() => {
        if (child.exitCode === null && child.signalCode === null) child.kill("SIGTERM");
      }, 1800);
      fallback.unref();
      child.once("exit", () => clearTimeout(fallback));
    }
    this.lastPort = "";
    this.config = void 0;
  }
  request(action, settings, minutes) {
    if (action === "take") {
      const current = this.status();
      this.work.take();
      return current;
    }
    if (action === "motion") {
      const kind = settings?.motion;
      if (kind && this.state === "desktop") this.send({ type: "daily", kind });
      return this.status();
    }
    if (action === "invite" || action === "prepare" || action === "configure") {
      if (!settings) throw Error("Missing partner configuration");
      const closet = this.closet();
      if (!canWear(settings.outfit, closet, settings.rare)) throw Error("Outfit is not available");
      if (!ownsKit(closet.owned ?? [], settings)) throw Error("Pet item is not available");
      this.days = closet.days ?? this.days;
      this.tracking = settings.port;
      if (!this.tracking) {
        this.port.clear();
        this.work.clear();
        this.lastPort = this.lastPort ? "off" : "";
      }
      if (action === "configure" && !this.child && !this.preparing) return this.status();
      if (!settings.agent) this.clearAlerts();
      this.config = { ...settings };
      if (action === "prepare") this.prepare();
      else if (action === "invite" && !this.child) this.start();
      else this.sync();
      this.sequence++;
    }
    if (action === "back" || action === "water") {
      this.returned = action;
      this.stop();
      return this.status();
    }
    if (this.state === "desktop" || this.state === "hidden") {
      if (minutes !== void 0 && action === "configure") this.focusAt = minutes > 0 ? Date.now() + minutes * 6e4 : 0;
      switch (action) {
        case "show":
        case "hide":
          this.state = action === "show" ? "desktop" : "hidden";
          this.sequence++;
          this.clearAlerts();
          this.work.take();
          this.sync();
          break;
        case "wave":
        case "cuddle":
        case "play":
          this.send({ type: "act", kind: action });
          break;
        case "test":
          this.send({ type: "notice", kind: "test" });
          break;
        case "mute":
          this.clearAlerts();
          this.mutedUntil = this.reminders.mute();
          this.sequence++;
          break;
        case "unmute":
          this.reminders.unmute();
          this.mutedUntil = 0;
          this.sequence++;
          break;
        case "snooze":
          this.reminders.snooze();
          break;
      }
    }
    return this.status();
  }
};

// src/index.ts
import { existsSync as existsSync4 } from "node:fs";
import { homedir as homedir2 } from "node:os";
import { join as join5, resolve } from "node:path";
import { readFileSync as readFileSync5 } from "node:fs";

// src/backup-store.ts
import { closeSync, constants, fstatSync, lstatSync as lstatSync2, mkdirSync, openSync, readFileSync as readFileSync2, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { randomUUID as randomUUID3 } from "node:crypto";
import { dirname, join as join2 } from "node:path";

// src/symbiosis.ts
function pair(id3, fish, item, name3, description, enName, enDescription) {
  return { id: id3, fish, equipped: item ? [item] : [], name: name3, description, enName, enDescription };
}
var SYMBIOSIS = [
  pair("home", ["c1-clownfish"], "c2-anemone", "\u5C0F\u4E11\u9C7C\u56DE\u5BB6", "\u5C0F\u4E11\u9C7C\u8BD5\u63A2\u7740\u7ED5\u8FC7\u6D77\u8475\uFF0C\u85CF\u8FDB\u89E6\u624B\uFF0C\u518D\u6084\u6084\u63A2\u51FA\u5934\u3002", "Home in the tentacles", "A clownfish circles an anemone, hides and peeks back out."),
  pair("cleaning", ["c11-cleanerwrasse", "c12-moray"], "", "\u7901\u7F1D\u5C0F\u8BCA\u6240", "\u6D77\u9CDD\u63A2\u51FA\u5934\uFF0C\u88C2\u5507\u9C7C\u6CBF\u7740\u5B83\u7684\u5634\u89D2\u6765\u56DE\u6E05\u7406\u3002", "Reef clinic", "A cleaner wrasse tends the corner of a moray\u2019s mouth."),
  { ...pair("return", ["c1-whale"], "", "\u4E09\u65E5\u56DE\u6E38", "\u83B7\u5F97\u300C\u4E09\u65E5\u7EED\u822A\u300D\u540E\uFF0C\u5C0F\u84DD\u9CB8\u6CBF\u7740\u4E09\u70B9\u5FAE\u5149\u6E38\u56DE\u3002", "Third-day return", "After earning the three-day revisit badge, the calf returns along three glints."), revisit: true },
  pair("calf", ["c1-whale", "c8-bluewhale"], "", "\u5E76\u80A9\u6362\u6C14", "\u5C0F\u84DD\u9CB8\u8FFD\u4E0A\u84DD\u9CB8\uFF0C\u8D34\u7740\u5B83\u7684\u80A9\u8180\u4E00\u8D77\u6D6E\u5411\u6C34\u9762\u3002", "Side by side", "The calf catches up with the blue whale and rises by its shoulder."),
  pair("silver", ["c3-sardines", "c8-whaleshark"], "", "\u94F6\u6D41\u5206\u5C94", "\u9CB8\u9CA8\u7A7F\u8FC7\u94F6\u8272\u6C99\u4E01\u9C7C\u7FA4\uFF0C\u4E24\u80A1\u94F6\u6D41\u7ED5\u8FC7\u5B83\uFF0C\u5728\u8EAB\u540E\u91CD\u65B0\u5408\u62E2\u3002", "Parting silver", "Sardines split around a whale shark, then close ranks behind it."),
  pair("moon", ["c4-jellyfish"], "water-moon", "\u6708\u4E0B\u547C\u5438", "\u6708\u5149\u6C34\u6BCD\u987A\u7740\u6C34\u6D41\u5347\u8D77\uFF0C\u6BCF\u6B21\u6536\u4F1E\u90FD\u7559\u4E0B\u4E00\u5708\u84DD\u5149\u3002", "Moonlit pulse", "The moon jelly rises, leaving a ring of blue light with each pulse."),
  pair("sentinel", ["c10-goby", "c10-shrimp"], "", "\u6C99\u5730\u53CC\u54E8", "\u867E\u864E\u9C7C\u5728\u867E\u7684\u8EAB\u4FA7\u505C\u7A33\uFF0C\u5FFD\u7136\u8DC3\u8D77\uFF0C\u53C8\u843D\u56DE\u6C99\u9762\u3002", "Sand watch", "A watchman goby pauses by a shrimp and hops back onto the sand."),
  pair("kelp", ["c3-seahorse"], "c1-kelp", "\u501F\u4E00\u7247\u53F6", "\u6D77\u9A6C\u6328\u7740\u6D77\u5E26\u505C\u9A7B\uFF0C\u8DDF\u968F\u53F6\u5C16\u5DE6\u53F3\u6447\u6446\u3002", "A leaf to hold", "A seahorse sways in time with the tip of a kelp blade."),
  pair("shell", ["c10-hermitcrab"], "c1-shell", "\u73CD\u73E0\u8BBF\u5BA2", "\u5BC4\u5C45\u87F9\u6CBF\u7740\u6C99\u7EB9\u722C\u5411\u8D1D\u58F3\uFF0C\u5728\u73CD\u73E0\u65C1\u77ED\u6682\u505C\u7559\u3002", "Pearl visitor", "A hermit crab pauses by the pearl before heading back across the sand."),
  pair("wing", ["c3-turtle"], "c6-seafan", "\u7D2B\u6247\u501F\u98CE", "\u6D77\u9F9F\u671D\u6D77\u6247\u6ED1\u7FD4\uFF0C\u5728\u6247\u7F18\u7F13\u7F13\u62AC\u8D77\u524D\u9CCD\u8F6C\u8EAB\u3002", "A turn by the fan", "A turtle glides to a violet sea fan, then banks away."),
  pair("escort", ["c14-pilotfish", "c7-oceanicwhitetip"], "", "\u9886\u822A\u642D\u6863", "\u821F\u9C24\u4ECE\u4E0B\u65B9\u8D76\u4E0A\u767D\u9CCD\u9CA8\uFF0C\u8DDF\u968F\u5B83\u8F6C\u5F2F\u3002", "Open sea escort", "A pilotfish matches the turn of an oceanic whitetip."),
  pair("jar", ["c14-octopus"], "c13-amphora", "\u9676\u7F50\u63A2\u9669", "\u7AE0\u9C7C\u987A\u7740\u6D77\u5E8A\u632A\u5230\u9676\u7F50\u65C1\uFF0C\u77ED\u6682\u85CF\u8EAB\u540E\u518D\u6B21\u73B0\u8EAB\u3002", "Hide and seek", "The octopus slips behind a sunken jar and peeks out again."),
  pair("garden", ["c11-butterflyfish"], "c2-coral", "\u73CA\u745A\u70B9\u5FC3", "\u8776\u9C7C\u505C\u5728\u679D\u68A2\u95F4\uFF0C\u8F7B\u8F7B\u70B9\u5544\u4E24\u4E0B\u518D\u6E38\u5F00\u3002", "Coral picnic", "A butterflyfish dips twice to browse the tips of staghorn coral."),
  pair("mast", ["c18-chromis"], "c7-shipwreck", "\u6845\u6746\u6349\u8FF7\u85CF", "\u9752\u7EFF\u96C0\u9CB7\u5206\u6279\u7ED5\u8FC7\u6C89\u8239\uFF0C\u5728\u6298\u65AD\u7684\u6845\u6746\u4E0A\u65B9\u96C6\u5408\u3002", "Around the mast", "Blue-green chromis regroup over the broken mast of the wreck."),
  pair("arches", ["c2-ray"], "basalt-arch", "\u7A7F\u8FC7\u9CB8\u95E8", "\u9CD0\u9C7C\u8D34\u7740\u5CA9\u58C1\u4FEF\u51B2\uFF0C\u4ECE\u77F3\u62F1\u540E\u65B9\u7A7F\u884C\u800C\u8FC7\u3002", "Through the arch", "A ray dives along the rock face and glides behind the basalt arch."),
  pair("chime", ["c6-lanternfish", "c4-flashlightfish"], "", "\u6697\u53F7\u5BF9\u7B54", "\u4E24\u6761\u5C0F\u9C7C\u9760\u8FD1\uFF0C\u6696\u9EC4\u4E0E\u51B0\u84DD\u7684\u5FAE\u5149\u5728\u6C34\u4E2D\u4EA4\u66FF\u95EA\u70C1\u3002", "Trading signals", "A lanternfish and flashlight fish exchange alternating amber and blue flashes."),
  pair("flying", ["c7-flyingfish", "c4-dolphin"], "", "\u9010\u6D6A\u98DE\u884C", "\u98DE\u9C7C\u8FFD\u4E0A\u6D77\u8C5A\u7684\u6D6A\u5C16\uFF0C\u63A0\u8FC7\u6C34\u9762\u540E\u9010\u6761\u843D\u4E0B\u3002", "Riding the wake", "Flying fish skim a dolphin\u2019s wake and descend one after another."),
  pair("silk", ["c8-rayschool", "c13-eagleray"], "", "\u91D1\u7FFC\u5217\u961F", "\u91D1\u9CD0\u5728\u6591\u70B9\u9E70\u9CD0\u8EAB\u540E\u5C55\u5F00\u4E24\u7FFC\uFF0C\u6392\u6210\u659C\u659C\u7684\u96C1\u9635\u3002", "Golden formation", "Golden rays fan into a chevron behind a spotted eagle ray."),
  pair("shimmer", ["c9-baitball", "c9-marlin"], "", "\u84DD\u67AA\u7834\u9635", "\u84DD\u67AA\u9C7C\u4ECE\u5916\u4FA7\u5207\u5165\uFF0C\u94F6\u6F6E\u9C7C\u7FA4\u6563\u5F00\u6210\u73AF\uFF0C\u518D\u6536\u62E2\u6210\u56E2\u3002", "Breaking the vortex", "A blue marlin cuts through a silver baitball that expands into a ring."),
  pair("spring", ["c5-nautilus"], "c8-vent", "\u70ED\u6CC9\u6D6E\u68AF", "\u9E66\u9E49\u87BA\u987A\u7740\u70ED\u6CC9\u4E0A\u65B9\u7684\u6C14\u6CE1\u7F13\u7F13\u4E0A\u5347\uFF0C\u518D\u6ED1\u56DE\u6DF1\u5904\u3002", "A lift from the vent", "A nautilus spirals up in the bubbles above a thermal vent.")
];

// src/client/journal.ts
var wonders = [
  { id: "weather:rain", title: skies["rain"], note: ["\u6C34\u9762\u6CDB\u8D77\u7EC6\u5BC6\u7684\u96E8\u7EB9\uFF0C\u7901\u77F3\u4E0B\u6324\u6EE1\u4E86\u8EB2\u96E8\u7684\u5C0F\u9C7C\u3002", "Ripples freckle the surface. Tiny fish shelter under the reef."], light: "day" },
  { id: "weather:snow", title: skies["snow"], note: ["\u5929\u5149\u51C9\u4E0B\u6765\uFF0C\u96EA\u82B1\u5728\u6C34\u9762\u4E0A\u65B9\u6253\u7740\u65CB\u3002", "The light turns pale as snow swirls above the water."], light: "dawn" },
  { id: "weather:aurora", title: skies["aurora"], note: ["\u6D77\u9762\u63A5\u4F4F\u4E00\u7F15\u9752\u7D2B\u8272\u7684\u5149\uFF0C\u50CF\u4E00\u5339\u7F13\u7F13\u8212\u5C55\u7684\u7EF8\u7F0E\u3002", "A ribbon of green and violet unfolds over the water."], light: "night" },
  { id: "weather:meteor", title: skies["meteor"], note: ["\u7B2C\u4E00\u9897\u661F\u5212\u8FC7\u540E\uFF0C\u8FDC\u5904\u53C8\u4EAE\u8D77\u4E86\u51E0\u9053\u7EC6\u7EC6\u7684\u5149\u3002", "A first bright streak cuts across the dark, then a few more."], light: "night" },
  { id: "weather:plankton", title: skies["plankton"], note: ["\u9C7C\u5C3E\u4E00\u6446\uFF0C\u6C34\u91CC\u5C31\u4EAE\u8D77\u4E00\u4E32\u7EC6\u788E\u7684\u84DD\u5149\u3002", "Little blue sparks follow each turn of a tail."], light: "night" },
  { id: "weather:bloom", title: skies["bloom"], note: ["\u5FAE\u5C0F\u7684\u5149\u70B9\u805A\u6210\u4E00\u7247\uFF0C\u6CBF\u7740\u6D0B\u6D41\u6162\u6162\u6F02\u8D70\u3002", "A cloud of tiny lights drifts away with the current."], light: "dusk" },
  { id: "weather:whales", title: skies["whales"], note: ["\u9065\u8FDC\u7684\u84DD\u8272\u526A\u5F71\u76F8\u7EE7\u6D6E\u73B0\uFF0C\u6E38\u8FC7\u4E00\u7247\u6708\u5149\u3002", "Distant blue silhouettes pass one by one through the moonlight."], light: "night" }
];
var dailyLife = [
  { id: "life:react", title: ["\u9694\u7A97\u62DB\u624B", "A little wave"], note: ["\u70B9\u4E00\u4E0B\u9CB8\u9C7C\u5A18\uFF0C\u770B\u770B\u5979\u600E\u6837\u5411\u4F60\u6253\u62DB\u547C\u3002", "Click the keeper to say hello."] },
  { id: "life:follow", title: ["\u5C0F\u6B65\u5FEB\u8DDF", "Tiny footsteps"], note: ["\u70B9\u4E00\u4E0B\u8FDC\u5904\u7684\u6C34\u9762\uFF0C\u5C0F\u732B\u4F1A\u8FFD\u7740\u9CB8\u9C7C\u5A18\u8DD1\u3002", "Tap the water across the tank and watch the kitten follow."] },
  { id: "life:play", title: ["\u732B\u54AA\u8D77\u8DF3", "The pounce"], note: ["\u7559\u610F\u811A\u8FB9\u7684\u5C0F\u732B\uFF0C\u770B\u770B\u5B83\u4EC0\u4E48\u65F6\u5019\u5FFD\u7136\u8DF3\u8D77\u6765\u3002", "Watch the kitten at her feet for a playful leap."] },
  { id: "life:held", title: ["\u6000\u91CC\u7684\u6696\u610F", "A quiet cuddle"], note: ["\u505C\u4E0B\u6765\u966A\u5B83\u4EEC\u4E00\u4F1A\u513F\uFF0C\u7B49\u5C0F\u732B\u8DF3\u56DE\u6000\u91CC\u3002", "Stay a little while and watch the kitten curl up in her arms."] }
];
var holidays2 = {
  "winter-solstice": { id: "winter-solstice", title: festivals2["winter-solstice"], note: ["\u4E00\u76CF\u6696\u706F\u3001\u4E00\u53EA\u5C0F\u732B\uFF0C\u966A\u4F60\u5EA6\u8FC7\u6F2B\u957F\u7684\u51AC\u591C\u3002", "A warm light and a kitten for the long winter night."], light: "night" },
  christmas: { id: "christmas", title: festivals2["christmas"], note: ["\u6D77\u6749\u4E0A\u6302\u6EE1\u4E86\u661F\u661F\uFF0C\u706F\u706B\u6620\u8FDB\u6D77\u91CC\u3002", "Starlight fills the sea fir and spills into the water."], light: "night" },
  countdown: { id: "countdown", title: festivals2["countdown"], note: ["\u70DF\u82B1\u7167\u4EAE\u4E86\u65E7\u5E74\u7684\u6700\u540E\u4E00\u6BB5\u822A\u7A0B\u3002", "Fireworks light the last voyage of the year."], light: "night" },
  "new-year": { id: "new-year", title: festivals2["new-year"], note: ["\u65B0\u5E74\u7684\u7B2C\u4E00\u675F\u5149\u7167\u8FDB\u4E86\u6D77\u6E7E\u3002", "The first light of the year reaches the bay."], light: "dawn" },
  "new-year-eve": { id: "new-year-eve", title: festivals2["new-year-eve"], note: ["\u7A97\u8FB9\u4EAE\u8D77\u56E2\u5706\u7684\u706F\u706B\uFF0C\u4E00\u8D77\u7B49\u5019\u65B0\u6625\u3002", "Lanterns glow by the glass as the new lunar year approaches."], light: "night" },
  spring: { id: "spring", title: festivals2["spring"], note: ["\u4E00\u62B9\u6731\u7EA2\u7A7F\u8FC7\u6D77\u9762\uFF0C\u7ED9\u9C7C\u7FA4\u634E\u6765\u65B0\u6625\u7684\u795D\u798F\u3002", "A thread of red carries New Year wishes across the sea."], light: "day" }
};
var known = new Set([...SYMBIOSIS, ...wonders, ...dailyLife].map((e) => e.id));
function validObservation(id3) {
  const festival = /^festival:([a-z-]+):\d{4}$/.exec(id3);
  return known.has(id3) || !!(festival && Object.hasOwn(holidays2, festival[1]));
}
var clocks2 = /* @__PURE__ */ new Map();
function journalDay(at, zone) {
  let clock = clocks2.get(zone);
  if (!clock) {
    clock = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
    clocks2.set(zone, clock);
  }
  const parts = clock.formatToParts(at);
  return ["year", "month", "day"].map((unit) => parts.find((p) => p.type === unit)?.value).join("-");
}

// src/backup-store.ts
var pattern = /^(daily|before-merge)-(\d{13})-([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})\.dshbadge$/;
var BackupStore = class {
  folder;
  engine;
  now;
  timer;
  today;
  retryAt = 0;
  resumeAt = 0;
  failed = false;
  constructor(engine, now = Date.now) {
    this.engine = engine;
    this.folder = join2(dirname(engine.file), "backups");
    this.now = now;
  }
  day(time2) {
    return journalDay(time2, this.engine.options.timezone);
  }
  ensureDirectory() {
    mkdirSync(this.folder, { recursive: true, mode: 448 });
    const s = lstatSync2(this.folder);
    if (!s.isDirectory() || s.isSymbolicLink() || process.getuid && s.uid !== process.getuid()) throw Error("invalid backup directory");
  }
  entries() {
    this.ensureDirectory();
    const items = [];
    for (const entry of readdirSync(this.folder, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const m = pattern.exec(entry.name);
      if (!m) continue;
      const s = lstatSync2(join2(this.folder, entry.name), { throwIfNoEntry: false });
      if (!s?.isFile() || s.nlink !== 1 || process.getuid && s.uid !== process.getuid()) continue;
      items.push({ kind: m[1] === "daily" ? "daily" : "before-merge", at: Number(m[2]), id: m[3], bytes: s.size, file: entry.name });
    }
    return items.sort((a, b) => b.at - a.at || a.id.localeCompare(b.id));
  }
  list() {
    return this.entries().slice(0, 30).map(({ file, ...metadata }) => metadata);
  }
  read(id3) {
    const entry = this.entries().find((x) => x.id === id3);
    if (!entry) throw Error("missing checkpoint");
    const fd = openSync(join2(this.folder, entry.file), constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
    try {
      const s = fstatSync(fd);
      if (!s.isFile() || s.nlink !== 1 || s.size > 50 * 1024 * 1024 || process.getuid && s.uid !== process.getuid()) throw Error("invalid checkpoint");
      return readFileSync2(fd, "utf8");
    } finally {
      closeSync(fd);
    }
  }
  write(kind, at) {
    this.ensureDirectory();
    const file = join2(this.folder, kind + "-" + at + "-" + randomUUID3() + ".dshbadge");
    const tmp = file + ".tmp";
    const text = this.engine.verifiedExport();
    try {
      writeFileSync(tmp, text, { mode: 384, flag: "wx", flush: true });
      if (readFileSync2(tmp, "utf8") !== text) throw Error("checkpoint write failed");
      renameSync(tmp, file);
    } finally {
      rmSync(tmp, { force: true });
    }
  }
  beforeMerge() {
    this.write("before-merge", this.now());
  }
  /** At most once per profile calendar day. Only files generated by this rotation are pruned. */
  daily() {
    const at = this.now(), day = this.day(at);
    if (day === this.today) return false;
    const prior = this.entries().filter((e) => e.kind === "daily" && e.at <= at);
    if (prior.some((e) => this.day(e.at) === day)) {
      this.today = day;
      return false;
    }
    this.write("daily", at);
    for (const old of prior.slice(6)) rmSync(join2(this.folder, old.file), { force: true });
    this.today = day;
    this.failed = false;
    return true;
  }
  /** Coalesce bursts of activity and wait for the host to go idle before doing disk work. */
  activity() {
    this.resumeAt = this.now() + 12e3;
  }
  /** Off the scan and turn-completion path. A failed disk write must not block the plugin. */
  schedule() {
    if (this.timer || this.now() < this.retryAt || this.today === this.day(this.now())) return;
    this.timer = setTimeout(() => {
      this.timer = void 0;
      if (!this.engine.db.isOpen) return;
      if (this.now() < this.resumeAt) {
        this.schedule();
        return;
      }
      try {
        this.daily();
      } catch {
        this.failed = true;
        this.retryAt = this.now() + 15 * 60 * 1e3;
      }
    }, 12e3);
    this.timer.unref();
  }
  stop() {
    clearTimeout(this.timer);
    this.timer = void 0;
  }
};

// src/index.ts
import { Remote, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";
import z6 from "@deepseek-ai/schemastery";

// src/engine.ts
import { DatabaseSync } from "node:sqlite";
import { createHash as createHash4, randomUUID as randomUUID5 } from "node:crypto";
import { mkdirSync as mkdirSync2, readFileSync as readFileSync3, chmodSync, mkdtempSync, rmSync as rmSync2, existsSync as existsSync2 } from "node:fs";
import { tmpdir } from "node:os";
import { isDeepStrictEqual } from "node:util";
import { dirname as dirname2, join as join3 } from "node:path";
import { z as z4 } from "zod";

// src/observations.ts
var sightingLimit = 128;
var undatedIds = new Set(SYMBIOSIS.map((e) => e.id));
function isSighting(id3, at, now) {
  if (!validObservation(id3)) return false;
  if (id3.startsWith("festival:")) {
    const year = Number(id3.slice(-4));
    if (year < 2026 || year > new Date(now).getUTCFullYear() + 1) return false;
  }
  return at === null ? undatedIds.has(id3) : typeof at === "number" && Number.isSafeInteger(at) && at > 0 && at <= now + 6e4;
}
function verifiedSightings(input2, now) {
  if (!input2 || typeof input2 !== "object" || Array.isArray(input2)) throw Error("invalid journal");
  const entries = Object.entries(input2);
  if (entries.length > sightingLimit || entries.some(([id3, at]) => !isSighting(id3, at, now))) throw Error("invalid journal");
  return Object.fromEntries(entries);
}
function joinSightings(a, b) {
  const out = { ...a };
  for (const [id3, at] of Object.entries(b)) {
    const prior = out[id3];
    out[id3] = prior === null || at === null ? null : prior === void 0 ? at : Math.min(prior, at);
  }
  if (Object.keys(out).length > sightingLimit) throw Error("journal over limit");
  return out;
}
function sightingCounts(log) {
  const ids3 = Object.keys(log);
  return {
    total: ids3.length,
    symbiosis: ids3.filter((id3) => undatedIds.has(id3)).length,
    wonders: ids3.filter((id3) => id3.startsWith("weather:")).length
  };
}

// src/frames.ts
var frameItems = [
  {
    id: "frame-amber",
    name: "\u7425\u73C0\u6F6E\u7A97",
    enName: "Amber Tide",
    price: 24e3,
    description: "\u94DC\u8237\u7A97\u9576\u5D4C\u7425\u73C0\u548C\u8D1D\u58F3\uFF0C\u6D77\u661F\u7559\u5728\u6CE2\u7EB9\u7684\u5C3D\u5934\u3002",
    enDescription: "Amber, shells and starfish set into a brass porthole.",
    category: "regular",
    slot: "frame"
  },
  {
    id: "frame-laurel",
    name: "\u6708\u6842\u4E91\u6E2F",
    enName: "Laurel Harbour",
    price: 88e3,
    description: "\u9752\u74F7\u6708\u6842\u8212\u5C55\uFF0C\u5F2F\u6708\u5782\u4E0B\uFF0C\u4E91\u95F4\u505C\u7740\u4E00\u8258\u5C0F\u8239\u3002",
    enDescription: "Celadon laurels, a hanging crescent and a sailboat among the clouds.",
    category: "regular",
    slot: "frame"
  },
  {
    id: "frame-celestial",
    name: "\u661F\u6D77\u56DE\u5ECA",
    enName: "Celestial Passage",
    price: 188e3,
    description: "\u661F\u8F68\u73AF\u7ED5\u9CB8\u5C3E\uFF0C\u7D2B\u6676\u706F\u7167\u4EAE\u4E24\u4FA7\u7684\u661F\u5EA7\u4E0E\u62F1\u5ECA\u3002",
    enDescription: "Crystal lanterns, arched columns and a whale fluke encircled by stars.",
    category: "regular",
    slot: "frame"
  }
];

// src/ocean-ledger.ts
import { randomUUID as randomUUID4 } from "node:crypto";
import { z as z3 } from "zod";

// src/economy.ts
var WELCOME_COINS = 60;
var COIN_HOUR = 36e5;
var chapterRates = {
  c1: 6,
  c16: 8,
  c10: 10,
  c2: 12,
  c17: 14,
  c11: 16,
  c18: 18,
  c3: 20,
  c19: 22,
  c12: 24,
  c4: 28,
  c20: 31,
  c13: 34,
  c5: 38,
  c14: 42,
  c6: 46,
  c7: 50,
  c15: 56,
  c8: 62,
  c9: 70
};
var historicalRates = new Map(CHAPTERS.flatMap((chapter2) => chapter2.rewards.map((id3) => {
  let variety = 0;
  for (const letter of id3) variety = (variety * 31 + letter.charCodeAt(0)) % 5;
  return [id3, chapterRates[chapter2.id] + variety];
})));
var legacyFishCoinRate = (id3) => historicalRates.get(id3) ?? 0;
var earningPower = {
  c1: 1,
  c16: 1,
  c10: 1,
  c2: 1,
  c17: 1,
  c11: 2,
  c18: 2,
  c3: 2,
  c19: 2,
  c12: 2,
  c4: 2,
  c20: 3,
  c13: 3,
  c5: 3,
  c14: 3,
  c6: 3,
  c7: 3,
  c15: 4,
  c8: 4,
  c9: 4
};
var rates = new Map(CHAPTERS.flatMap((chapter2) => chapter2.rewards.map((id3) => [id3, earningPower[chapter2.id]])));
var fishCoinRate = (id3) => rates.get(id3) ?? 0;
var RATE_SCALE = 32;
function tankCoinRate(ids3) {
  const powers = Array.from(new Set(ids3), fishCoinRate).filter((x) => x > 0).sort((a, b) => b - a);
  const ticks = powers.reduce((sum, power, i) => sum + power * (i < 8 ? 32 : i < 24 ? 8 : i < 56 ? 4 : 1), 0);
  return ticks / RATE_SCALE;
}

// src/ocean-ledger.ts
var id2 = z3.string().min(1).max(128);
var ids2 = z3.array(id2).max(2048);
var actionSchema = z3.discriminatedUnion("type", [
  z3.strictObject({ type: z3.literal("stock"), fish: ids2, edition: z3.literal(3).optional() }),
  z3.strictObject({ type: z3.literal("collect") }),
  z3.strictObject({ type: z3.literal("buy"), item: id2, edition: z3.literal(3).optional(), paid: z3.int().nonnegative().optional() }),
  z3.strictObject({ type: z3.literal("equip"), item: id2, equipped: z3.boolean() }),
  z3.strictObject({ type: z3.literal("legacy"), items: ids2, equipped: ids2 })
]);
var recordSchema = z3.strictObject({ id: z3.uuid(), at: z3.int().nonnegative(), order: z3.int().min(0), action: actionSchema });
var entriesSchema = z3.array(recordSchema).max(1e5);
var oldEntries = entriesSchema.refine((records) => records.every((r) => !("edition" in r.action)));
var oceanBackupSchema = z3.discriminatedUnion("version", [
  z3.strictObject({ version: z3.literal(1), entries: oldEntries }),
  z3.strictObject({ version: z3.literal(2), entries: oldEntries, creditedThrough: z3.int().nonnegative().optional() }),
  z3.strictObject({ version: z3.literal(3), entries: entriesSchema, creditedThrough: z3.int().nonnegative().optional(), legacyThrough: z3.int().nonnegative() })
]);
var byId = new Map([...SHOP_ITEMS, ...partnerItems, ...frameItems].map((item) => [item.id, item]));
var byTime = (a, b) => a.at - b.at || a.order - b.order || a.id.localeCompare(b.id);
var sorted = (items) => [...new Set(items)].sort();
var sameIds = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
var coin = BigInt(COIN_HOUR * RATE_SCALE);
function initial(legacyThrough) {
  return {
    units: BigInt(WELCOME_COINS) * coin,
    at: 0,
    order: -1,
    rate: 0,
    legacyRate: 0,
    legacyThrough,
    fish: [],
    owned: /* @__PURE__ */ new Set(),
    display: /* @__PURE__ */ new Map(),
    decorByYear: {}
  };
}
function advance(w, to) {
  if (to <= w.at) return;
  const oldMs = w.legacyRate > 0 ? Math.max(0, Math.min(w.legacyThrough, to) - w.at) : 0;
  w.units += BigInt(oldMs) * BigInt(w.legacyRate * RATE_SCALE) + BigInt(to - w.at - oldMs) * BigInt(w.rate * RATE_SCALE);
  w.at = to;
}
function entitlements(view) {
  const chapters = new Map(view.collection.chapters.filter((c) => c.unlocked).map((c) => [c.id, c.completedAt]));
  const fish = new Map(view.collection.chapters.filter((c) => c.unlocked).flatMap((c) => c.rewards.map((id3) => [id3, c.completedAt])));
  for (const id3 of view.collection.unlockedDecor) if (!fish.has(id3)) fish.set(id3, 0);
  return { dates: view.activeDates, chapters, fish, badges: new Map(view.earned.map((b) => [b.id, b.achievedAt])) };
}
function allowedAt(grants, id3, at) {
  return (grants.get(id3) ?? Infinity) <= at;
}
function itemFor(id3) {
  const item = byId.get(id3);
  if (!item) throw new Error("\u6D77\u6D0B\u5546\u5E97\u6CA1\u6709\u8FD9\u4EF6\u5546\u54C1");
  return item;
}
var OceanLedger = class {
  db;
  date;
  now;
  cachedView;
  constructor(db, date, now) {
    this.db = db;
    this.date = date;
    this.now = now;
    db.exec("CREATE TABLE IF NOT EXISTS ocean_events(id TEXT PRIMARY KEY, record TEXT NOT NULL)");
  }
  entries() {
    return this.db.prepare("SELECT record FROM ocean_events").all().map((row) => JSON.parse(String(row.record))).sort(byTime);
  }
  put(entry) {
    const value = JSON.stringify(recordSchema.parse(entry));
    const old = this.db.prepare("SELECT record FROM ocean_events WHERE id=?").get(entry.id);
    if (old && old.record !== value && JSON.stringify(recordSchema.parse(JSON.parse(String(old.record)))) !== value) throw new Error("\u540C\u4E00\u7B14\u6D77\u6D0B\u4EA4\u6613\u5728\u4E24\u4EFD\u5B58\u6863\u4E2D\u4E0D\u4E00\u81F4");
    if (!old) this.cachedView = void 0;
    if (!old) this.db.prepare("INSERT INTO ocean_events VALUES (?,?)").run(entry.id, value);
  }
  authorizePurchase(item, at, grants) {
    if (item.startsOn || item.endsOn) {
      const day = this.date(at);
      if (!isInSeason(item, day, grants.dates))
        throw new Error("\u5F53\u524D\u4E0D\u5728\u8FD9\u4EF6\u5546\u54C1\u7684\u53D1\u552E\u65E5\u671F\u5185");
    }
    if (item.badgeId && !allowedAt(grants.badges, item.badgeId, at)) throw new Error("\u9700\u8981\u5148\u83B7\u5F97\u8FD9\u4EF6\u5546\u54C1\u5BF9\u5E94\u7684\u9650\u5B9A\u5FBD\u7AE0");
  }
  apply(w, entry) {
    const { at, order, action } = entry;
    advance(w, at);
    w.order = order;
    if (action.type === "stock") {
      w.fish = sorted(action.fish.filter((id3) => fishCoinRate(id3) > 0));
      w.rate = tankCoinRate(w.fish);
      w.legacyRate = action.edition === 3 ? 0 : w.fish.reduce((sum, id3) => sum + legacyFishCoinRate(id3), 0);
      return;
    }
    if (action.type === "collect") return;
    if (action.type === "legacy") {
      for (const id3 of action.items) {
        const item2 = itemFor(id3);
        if (item2.legacyChapterId) {
          w.decorByYear = void 0;
          w.owned.add(id3);
        }
      }
      for (const id3 of action.equipped) {
        const item2 = itemFor(id3);
        if (w.owned.has(id3) && item2.legacyChapterId) w.display.set(item2.slot, id3);
      }
      return;
    }
    const item = itemFor(action.item);
    if (action.type === "buy") {
      if (w.owned.has(item.id)) return;
      const price = action.paid ?? (action.edition === 3 ? item.price : legacyShopPrices[item.id]);
      const cost = BigInt(price) * coin;
      if (w.units < cost) throw new Error("\u91D1\u5E01\u4E0D\u8DB3\uFF0C\u9C7C\u7F38\u6301\u7EED\u4EA7\u5E01\u540E\u5373\u53EF\u8D2D\u4E70");
      w.units -= cost;
      w.owned.add(item.id);
      if (w.decorByYear && item.slot !== "partner") {
        const year = at > 0 ? this.date(at).slice(0, 4) : "";
        if (/^\d{4}$/.test(year)) w.decorByYear[year] = (w.decorByYear[year] ?? 0) + 1;
        else w.decorByYear = void 0;
      }
    } else {
      if (item.slot === "partner") throw new Error("\u4F19\u4F34\u7528\u54C1\u4E0D\u80FD\u4F5C\u4E3A\u6C34\u65CF\u9986\u9648\u8BBE");
      if (!w.owned.has(item.id)) throw new Error("\u8BF7\u5148\u8D2D\u4E70\u8FD9\u4EF6\u88C5\u9970");
      if (action.equipped) w.display.set(item.slot, item.id);
      else if (w.display.get(item.slot) === item.id) w.display.delete(item.slot);
    }
  }
  load() {
    const w = initial(this.legacyThrough());
    for (const entry of this.entries()) this.apply(w, entry);
    return w;
  }
  legacyThrough() {
    return Number(this.db.prepare("SELECT value FROM config WHERE key='oceanLegacyThrough'").get()?.value ?? 0);
  }
  setLegacyThrough(at) {
    this.db.prepare("INSERT OR REPLACE INTO config (key,value) VALUES ('oceanLegacyThrough',?)").run(String(at));
    this.cachedView = void 0;
  }
  /** Old stock earns at its original rate up to this profile's first upgrade.
   * A new stock entry always uses current rates, regardless of any imported legacy checkpoint. */
  adoptRates() {
    if (this.db.prepare("SELECT 1 FROM config WHERE key='oceanLegacyThrough'").get()) return;
    const rows = this.entries();
    const at = rows.length ? Math.max(Math.floor(this.now()), this.creditedThrough(), rows.at(-1)?.at ?? 0) : 0;
    this.setLegacyThrough(at);
    if (at > this.creditedThrough()) this.rememberCredit(at);
  }
  // A single clock checkpoint keeps an acknowledged credit spendable after clock rollback.
  // Its timestamp is merged by maximum; it cannot add income to the stock timeline.
  creditedThrough() {
    return Number(this.db.prepare("SELECT value FROM config WHERE key='oceanCreditedThrough'").get()?.value ?? 0);
  }
  rememberCredit(at) {
    this.db.prepare("INSERT OR REPLACE INTO config (key,value) VALUES ('oceanCreditedThrough',?)").run(String(at));
  }
  project(w) {
    const checkpoint = this.creditedThrough();
    advance(w, checkpoint);
    const prior = w.units / coin;
    const asOf = Math.max(w.at, Math.floor(this.now()));
    advance(w, asOf);
    if (w.units / coin > prior) this.rememberCredit(asOf);
    const remainder = Number(w.units % coin) / RATE_SCALE;
    return {
      balance: Number(w.units / coin),
      remainder,
      coinsPerHour: w.rate,
      asOf,
      nextCoinAt: w.rate ? asOf + Math.ceil((COIN_HOUR - remainder) / w.rate) : null,
      owned: sorted(w.owned),
      equipped: sorted(w.display.values()),
      ...w.decorByYear && Object.keys(w.decorByYear).length ? { decorByYear: { ...w.decorByYear } } : {}
    };
  }
  add(w, action) {
    const at = Math.max(this.creditedThrough(), w.at, Math.floor(this.now()));
    const entry = { id: randomUUID4(), at, order: at === w.at ? w.order + 1 : 0, action };
    this.apply(w, entry);
    this.put(entry);
  }
  view(view) {
    const head = String(this.db.prepare("SELECT id FROM ocean_events ORDER BY rowid DESC LIMIT 1").get()?.id ?? "");
    if (this.cachedView?.view !== view || this.cachedView.head !== head)
      this.cachedView = { view, head, wallet: this.load() };
    return this.project({ ...this.cachedView.wallet });
  }
  execute(action, view) {
    const grants = entitlements(view), w = this.load();
    if (action.type === "stock") {
      if (action.fish.some((id3) => !grants.fish.has(id3))) throw new Error("\u53EA\u80FD\u653E\u5165\u771F\u5B9E\u89E3\u9501\u7684\u6D77\u6D0B\u751F\u7269");
      action = { ...action, fish: sorted(action.fish), edition: 3 };
      if (sameIds(w.fish, action.fish)) return;
    }
    if (action.type === "buy") {
      if (w.owned.has(action.item)) return;
      const item = itemFor(action.item);
      const lastCredit = Math.max(w.at, this.creditedThrough());
      if ((item.startsOn || item.endsOn) && lastCredit > this.now() && this.date(lastCredit) !== this.date(this.now()))
        throw new Error("\u8BBE\u5907\u65F6\u949F\u65E9\u4E8E\u4E0A\u6B21\u6D77\u6D0B\u4EA4\u6613\uFF0C\u8BF7\u6821\u51C6\u65F6\u95F4\u540E\u8D2D\u4E70\u9650\u5B9A\u88C5\u9970");
      this.authorizePurchase(item, this.now(), grants);
      action = { ...action, paid: item.price, edition: 3 };
    }
    if (action.type === "equip" && w.owned.has(action.item) && w.display.get(itemFor(action.item).slot) === action.item === action.equipped) return;
    this.add(w, action);
  }
  /** Retain previously admitted residents only. No new rewards from corrected sessions. */
  historicalResidents() {
    const rows = this.db.prepare(`SELECT DISTINCT fish.value AS id FROM ocean_events, json_each(record,'$.action.fish') AS fish
      WHERE json_extract(record,'$.action.type')='stock' ORDER BY fish.value`).all();
    return rows.map((row) => String(row.id)).filter((id3) => fishCoinRate(id3) > 0);
  }
  /** Called inside the same transaction as fish preferences, so a bad preset changes nothing. */
  applyLayout(ids3) {
    const w = this.load();
    const bySlot = /* @__PURE__ */ new Map();
    for (const id3 of ids3) {
      const item = itemFor(id3);
      if (item.slot === "partner") throw new Error("\u4F19\u4F34\u7528\u54C1\u4E0D\u80FD\u4F5C\u4E3A\u6C34\u65CF\u9986\u9648\u8BBE");
      if (!w.owned.has(id3)) throw new Error("\u5E03\u666F\u5305\u542B\u672A\u8D2D\u4E70\u7684\u88C5\u9970\uFF0C\u672A\u4FEE\u6539\u5F53\u524D\u6C34\u65CF\u9986");
      if (bySlot.has(item.slot)) throw new Error("\u540C\u4E00\u4F4D\u7F6E\u53EA\u80FD\u653E\u4E00\u4EF6\u88C5\u9970");
      bySlot.set(item.slot, id3);
    }
    for (const [slot, id3] of w.display) if (!bySlot.has(slot)) this.add(w, { type: "equip", item: id3, equipped: false });
    for (const [slot, id3] of bySlot) if (w.display.get(slot) !== id3) this.add(w, { type: "equip", item: id3, equipped: true });
  }
  /** Only chapters that were earned by the migration date supply grandfathered decor. */
  grandfather(view, cutoff, selected, eligible) {
    const grants = entitlements(view), w = this.load();
    const items = SHOP_ITEMS.filter((item) => item.legacyChapterId && (!eligible || eligible.has(item.legacyChapterId)) && allowedAt(grants.chapters, item.legacyChapterId, cutoff) && !w.owned.has(item.id)).map((item) => item.id);
    if (items.length) this.add(w, { type: "legacy", items, equipped: selected.filter((id3) => items.includes(id3)) });
  }
  export() {
    const creditedThrough = this.creditedThrough();
    return { version: 3, legacyThrough: this.legacyThrough(), entries: this.entries(), ...creditedThrough ? { creditedThrough } : {} };
  }
  import(data, view) {
    const grants = entitlements(view);
    if (data.version !== 1 && data.creditedThrough && data.creditedThrough > this.creditedThrough()) {
      if (data.creditedThrough > this.now() + 3e5) throw new Error("\u6D77\u6D0B\u5546\u5E97\u5B58\u6863\u65F6\u949F\u8D85\u524D\uFF0C\u8BF7\u6838\u5BF9\u8BBE\u5907\u65F6\u95F4");
      this.rememberCredit(data.creditedThrough);
    }
    let legacyThrough = data.version === 3 ? data.legacyThrough : 0;
    if (data.version < 3 && data.entries.length) {
      const latest = data.entries.reduce((at, r) => Math.max(at, r.at), 0);
      const proof = Math.max(latest, data.version === 2 ? data.creditedThrough ?? 0 : 0);
      legacyThrough = this.legacyThrough() === 0 ? Math.max(Math.floor(this.now()), proof) : proof;
    }
    if (legacyThrough > this.legacyThrough()) {
      if (legacyThrough > this.now() + 3e5) throw new Error("\u6D77\u6D0B\u5546\u5E97\u5B58\u6863\u65F6\u949F\u8D85\u524D\uFF0C\u8BF7\u6838\u5BF9\u8BBE\u5907\u65F6\u95F4");
      this.setLegacyThrough(legacyThrough);
      if (legacyThrough > this.creditedThrough()) this.rememberCredit(legacyThrough);
    }
    for (const entry of data.entries) {
      const known2 = this.db.prepare("SELECT 1 FROM ocean_events WHERE id=?").get(entry.id);
      if (!known2) {
        if (entry.at > this.now() + 3e5) throw new Error("\u6D77\u6D0B\u5546\u5E97\u5B58\u6863\u65F6\u949F\u8D85\u524D\uFF0C\u8BF7\u6838\u5BF9\u8BBE\u5907\u65F6\u95F4");
        const a = entry.action;
        if (a.type === "stock" && a.fish.some((id3) => !allowedAt(grants.fish, id3, entry.at))) continue;
        if (a.type === "legacy" && [...a.items, ...a.equipped].some((id3) => {
          const chapter2 = itemFor(id3).legacyChapterId;
          return !chapter2 || !allowedAt(grants.chapters, chapter2, entry.at);
        })) continue;
        if (a.type === "buy") {
          if (data.version === 3 && a.edition !== 3 && entry.at > data.legacyThrough) throw new Error("\u5386\u53F2\u5546\u54C1\u6536\u636E\u665A\u4E8E\u65E7\u7248\u5546\u5E97\u7684\u7ED3\u7B97\u65F6\u95F4");
          const item = itemFor(a.item);
          this.authorizePurchase(item, entry.at, grants);
          const listed = a.edition === 3 ? item.price : legacyShopPrices[item.id];
          if (listed === void 0 || a.paid !== void 0 && a.paid !== listed) throw new Error("\u5907\u4EFD\u7684\u5546\u54C1\u4EF7\u683C\u4E0E\u7248\u672C\u76EE\u5F55\u4E0D\u4E00\u81F4");
        }
      }
      this.put(entry);
    }
    try {
      this.load();
    } catch (error) {
      if (error instanceof Error && error.message.includes("\u91D1\u5E01\u4E0D\u8DB3"))
        throw new Error("\u4E24\u53F0\u8BBE\u5907\u5206\u522B\u6D88\u8D39\u4E86\u540C\u4E00\u4EFD\u4F59\u989D\uFF0C\u91D1\u5E01\u4E0D\u8DB3\u4EE5\u5408\u5E76\u8FD9\u4E9B\u8D2D\u4E70\u8BB0\u5F55\u3002\u4E24\u4EFD\u539F\u5B58\u6863\u90FD\u53EF\u7EE7\u7EED\u4F7F\u7528\u3002");
      throw error;
    }
  }
};

// src/reef.ts
var reefKinds = ["coral", "fleet", "whale", "glow", "garden", "returning"];
function reefStamp(look) {
  return look && [...reefKinds.map((k) => look[k]), look.flora[0], look.seed.toString(36)].join("");
}

// src/voyage-year.ts
function emptyLog() {
  return {
    sessions: 0,
    repeated: 0,
    crossDays: 0,
    maxRounds: 0,
    tools: 0,
    toolKinds: 0,
    toolRounds: 0,
    longestChain: 0,
    groups: { find: 0, build: 0, run: 0, team: 0, other: 0 },
    hours: Array(24).fill(0),
    weekdays: Array(7).fill(0),
    missingUsage: 0,
    monthlyRounds: Array(12).fill(0),
    monthTools: Array(12).fill(0),
    topDayRounds: 0,
    busiestMonth: 0
  };
}
function groupTool(raw) {
  const s = raw.toLowerCase().replace(/[^a-z0-9]+/g, " ");
  if (/\b(agent|agents|spawn|delegate|subagent|dispatch|handoff|teammate)\b/.test(s)) return "team";
  if (/\b(edit|apply|write|patch|create|update|replace|multiupdate|multiedit|save|insert|notebookedit)\b/.test(s)) return "build";
  if (/\b(shell|execute|run|exec|test|bash|powershell|terminal|command|python|compile|build)\b/.test(s)) return "run";
  if (/\b(grep|glob|lookup|read|find|list|web|search|fetch|websearch|webfetch|ls|view|open|cat|browse|get|inspect)\b/.test(s)) return "find";
  return "other";
}
function voyageYears(today, date, days, facts, rounds, earned, collection, zone = "Asia/Shanghai", now = Date.now(), dialogueDays) {
  const years = /* @__PURE__ */ new Map();
  function of(day) {
    const year = Number(day.slice(0, 4));
    let data = years.get(year);
    if (!data) {
      data = { year, days: 0, dialogues: 0, tokens: 0, bestStreak: 0, badges: 0, badgeIds: [], chapters: 0, fish: 0, monthly: Array(12).fill(0), log: emptyLog() };
      years.set(year, data);
    }
    return data;
  }
  of(today);
  let last = -Infinity, streak = 0;
  for (const day of days) {
    const item = of(day);
    const index = Date.parse(day + "T00:00:00Z") / 864e5;
    streak = item.days && index === last + 1 ? streak + 1 : 1;
    item.bestStreak = Math.max(streak, item.bestStreak);
    last = index;
    item.days++;
    item.monthly[Number(day.slice(5, 7)) - 1]++;
    item.firstDay ??= day;
    item.lastDay = day;
  }
  const yearSessions = /* @__PURE__ */ new Map(), tools = /* @__PURE__ */ new Map();
  const perThread = /* @__PURE__ */ new Map(), daily = /* @__PURE__ */ new Map();
  const windows = /* @__PURE__ */ new Map();
  const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: zone });
  const ordered = rounds.some((r, i) => i > 0 && r.time < rounds[i - 1].time) ? [...rounds].sort((a, b) => a.time - b.time) : rounds;
  for (const r of ordered) {
    if (r.time > now + 3e5) continue;
    const d = date(r.time), y = of(d), m = Number(d.slice(5, 7)) - 1, l = y.log;
    const depth = l.depth ??= { multiDay: 0, fivePlus: 0, linked: 0, delegated: 0 };
    const window = windows.get(y.year) ?? { first: [], last: [] };
    const used = !!r.tools?.length;
    if (window.first.length < 20) window.first.push(used);
    window.last.push(used);
    if (window.last.length > 20) window.last.shift();
    windows.set(y.year, window);
    y.dialogues++;
    l.monthlyRounds[m]++;
    if (!l.firstRound || d < l.firstRound) l.firstRound = d;
    l.hours[Number(clock.format(r.time))]++;
    l.weekdays[(/* @__PURE__ */ new Date(d + "T00:00:00Z")).getUTCDay()]++;
    const perDay = (daily.get(d) ?? 0) + 1;
    daily.set(d, perDay);
    if (perDay > l.topDayRounds || perDay === l.topDayRounds && d < l.topDate) {
      l.topDayRounds = perDay;
      l.topDate = d;
    }
    if (r.session) {
      const sessions = yearSessions.get(y.year) ?? /* @__PURE__ */ new Map();
      yearSessions.set(y.year, sessions);
      const dates2 = sessions.get(r.session) ?? /* @__PURE__ */ new Set();
      dates2.add(d);
      sessions.set(r.session, dates2);
      l.sessions = sessions.size;
      l.crossDays = Math.max(l.crossDays, dates2.size);
      const counts = perThread.get(y.year) ?? /* @__PURE__ */ new Map();
      perThread.set(y.year, counts);
      const n = (counts.get(r.session) ?? 0) + 1;
      counts.set(r.session, n);
      if (n === 2) l.repeated++;
      l.maxRounds = Math.max(l.maxRounds, n);
    }
    if (r.tools?.length) {
      const names = tools.get(y.year) ?? /* @__PURE__ */ new Set();
      tools.set(y.year, names);
      l.toolRounds++;
      l.tools += r.tools.length;
      l.monthTools[m] += r.tools.length;
      l.longestChain = Math.max(l.longestChain, r.tools.length);
      const groups = /* @__PURE__ */ new Set();
      for (const name3 of r.tools) {
        names.add(name3);
        const group = groupTool(name3);
        groups.add(group);
        l.groups[group]++;
      }
      if (groups.has("team")) depth.delegated++;
      if (groups.has("build") && groups.has("run")) depth.linked++;
      l.toolKinds = names.size;
    }
  }
  for (const fact of facts) {
    if (fact.time > now + 3e5) continue;
    if (fact.feature.usage) of(date(fact.time)).tokens += fact.feature.usage;
    if (fact.feature.missing) of(date(fact.time)).log.missingUsage++;
  }
  for (const badge of [...earned].reverse()) {
    const item = of(date(badge.achievedAt));
    item.badges++;
    item.badgeIds.push(badge.id);
  }
  for (const chapter2 of collection.chapters) if (chapter2.unlocked && chapter2.completedAt !== void 0) {
    const item = of(date(chapter2.completedAt));
    item.chapters++;
    item.fish += chapter2.rewards.length;
  }
  if (dialogueDays) for (const [day, n] of daily) dialogueDays[day] = n;
  for (const y of years.values()) {
    const depth = y.log?.depth, window = windows.get(y.year);
    if (depth && window) {
      const size = Math.min(20, Math.floor(y.dialogues / 2));
      if (size >= 5 && y.log.topDayRounds < y.dialogues) depth.bookends = {
        size,
        early: window.first.slice(0, size).filter(Boolean).length,
        late: window.last.slice(-size).filter(Boolean).length
      };
      for (const [thread, dates2] of yearSessions.get(y.year) ?? []) {
        const n = perThread.get(y.year).get(thread);
        if (n >= 5) depth.fivePlus++;
        if (dates2.size > 1) depth.multiDay++;
        const points = Array.from(dates2);
        const best = depth.focus;
        if (!best || points.length > best.days || points.length === best.days && n > best.rounds)
          depth.focus = { start: points[0], end: points.at(-1), days: points.length, rounds: n };
        for (let i = 1; i < points.length; i++) {
          const from = points[i - 1], to = points[i], elapsed = (Date.parse(to) - Date.parse(from)) / 864e5;
          if (elapsed > (depth.returnVisit?.elapsed ?? 0)) depth.returnVisit = { from, to, elapsed };
        }
      }
    }
    const l = y.log, weights = y.dialogues ? l.monthlyRounds : y.monthly;
    l.busiestMonth = weights.indexOf(Math.max(...weights));
  }
  return [...years.values()].sort((a, b) => b.year - a.year);
}

// src/reef-history.ts
var levels = {
  coral: [2, 4, 8, 20, 60],
  fleet: [1, 3, 7, 15, 30],
  whale: [1, 3, 7, 15, 30],
  glow: [3, 6, 12, 24, 48],
  garden: [2, 5, 12, 30, 90],
  returning: [1, 2, 4, 8, 16]
};
function include(span, day) {
  if (!span.first || day < span.first) span.first = day;
  if (!span.last || day > span.last) span.last = day;
}
function createReefHistory(localDate, zone) {
  const hour = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hourCycle: "h23" });
  const look = { seed: 0, flora: "bell", coral: 0, fleet: 0, whale: 0, glow: 0, garden: 0, returning: 0 };
  const stats = Object.fromEntries(reefKinds.map((kind) => [kind, { value: 0, next: levels[kind][0] }]));
  const spans = /* @__PURE__ */ new Map();
  const tools = /* @__PURE__ */ new Map();
  const seen = { fleet: /* @__PURE__ */ new Set(), whale: /* @__PURE__ */ new Set(), glow: /* @__PURE__ */ new Set(), returning: /* @__PURE__ */ new Set() };
  const steps = /* @__PURE__ */ new Map();
  let firstCompletion;
  function advance2(kind, proof) {
    const stat = stats[kind];
    if (stat.next === void 0 || stat.value < stat.next) return;
    const stage = levels[kind].filter((n) => n <= stat.value).length;
    look[kind] = stage;
    const next = levels[kind][stage];
    if (next === void 0) delete stat.next;
    else stat.next = next;
    const changes = steps.get(proof) ?? {};
    changes[kind] = stage;
    steps.set(proof, changes);
  }
  function once(kind, day, proof) {
    if (seen[kind].has(day)) return;
    seen[kind].add(day);
    const stat = stats[kind];
    include(stat, day);
    stat.value++;
    advance2(kind, proof);
  }
  function best(kind, span, proof) {
    const stat = stats[kind];
    if (span.value < stat.value) return;
    if (span.value === stat.value && span.last <= stat.last) return;
    Object.assign(stat, span);
    advance2(kind, proof);
  }
  function record2(r, sessionDays, crew, complex, arrivals) {
    const proof = localDate(r.time);
    if (!firstCompletion) {
      firstCompletion = proof;
      look.seed = Math.imul(Date.parse(proof + "T00:00:00Z") / 864e5, 2654435761) >>> 0;
    }
    const span = spans.get(r.session) ?? { value: 0 };
    for (const input2 of r.inputs) {
      if (input2.time > r.time) continue;
      const day = localDate(input2.time);
      if (firstCompletion < day && arrivals.has(day)) once("returning", day, proof);
      include(span, day);
      const h = Number(hour.format(input2.time));
      if (h >= 22 || h < 5) once("glow", day, proof);
    }
    span.value = sessionDays;
    spans.set(r.session, span);
    best("coral", span, proof);
    if (crew) once("fleet", proof, proof);
    if (complex) once("whale", proof, proof);
    for (const tool of r.tools ?? []) {
      if (!tool) continue;
      const usage2 = tools.get(tool) ?? { value: 0, first: proof };
      if (usage2.last === proof) continue;
      usage2.last = proof;
      usage2.value++;
      tools.set(tool, usage2);
      if (!look.garden && usage2.value === levels.garden[0]) {
        const group = groupTool(tool);
        look.flora = group === "find" ? "fan" : group === "build" ? "ribbon" : "bell";
      }
      best("garden", usage2, proof);
    }
  }
  function history() {
    const timeline = [];
    const then = { seed: look.seed, flora: "bell", coral: 0, fleet: 0, whale: 0, glow: 0, garden: 0, returning: 0 };
    for (const date of [...steps.keys()].sort()) {
      const step = steps.get(date);
      const changed = reefKinds.filter((k) => step[k] !== void 0);
      Object.assign(then, step);
      if (then.garden) then.flora = look.flora;
      timeline.push({ date, look: { ...then }, changed });
    }
    return { look, stats, timeline };
  }
  return { record: record2, history };
}

// src/return-voyage.ts
var dayNumber = (date) => Date.parse(date + "T00:00:00Z") / 864e5;
function returnVoyage({ localDate, dates: dates2, sessions, rounds, metas, earned, now, active }, reef) {
  const proofs = /* @__PURE__ */ new Map(), tools = /* @__PURE__ */ new Set();
  function note(id3, at, value) {
    const old = proofs.get(id3);
    if (!old || at < old.at) proofs.set(id3, { id: id3, at, value, day: localDate(at) });
    else if (value > old.value) old.value = value;
  }
  const childIntervals = /* @__PURE__ */ new Map();
  for (const [child, meta] of metas) {
    const parent = meta.parentSession;
    if (!parent || meta.origin !== "subagent") continue;
    let start;
    for (const e of sessions.get(child) ?? []) {
      if (e.type === "turn/start") start = e.feature.turn === void 0 ? void 0 : { at: e.time, turn: e.feature.turn };
      if (e.type !== "turn/end") continue;
      if (start && e.feature.turn === start.turn && e.feature.completed === true && e.time >= start.at && e.time <= now) {
        const list = childIntervals.get(parent) ?? [];
        list.push({ from: start.at, to: e.time, child });
        childIntervals.set(parent, list);
      }
      start = void 0;
    }
  }
  for (const list of childIntervals.values()) list.sort((a, b) => a.to - b.to);
  const today = localDate(now), days = dates2.filter((d) => d <= today);
  const arrivals = /* @__PURE__ */ new Map();
  for (let i = 1; i < days.length; i++) {
    const gap = dayNumber(days[i]) - dayNumber(days[i - 1]) - 1;
    const at = active?.get(days[i]);
    if (gap >= 7 && at !== void 0 && at <= now) arrivals.set(days[i], { at, gap });
  }
  const offset = /* @__PURE__ */ new Map(), seen = /* @__PURE__ */ new Map();
  let longest = /* @__PURE__ */ new Set();
  for (const r of rounds) {
    const meta = metas.get(r.session);
    if (meta?.origin === "subagent" || meta?.parentSession || !r.inputs.length || r.time > now) continue;
    const first = r.inputs[0].time;
    if (first > r.time) continue;
    const days2 = seen.get(r.session) ?? /* @__PURE__ */ new Set();
    for (const input2 of r.inputs) if (input2.time <= r.time) days2.add(dayNumber(localDate(input2.time)));
    seen.set(r.session, days2);
    if (days2.size > longest.size) longest = days2;
    if (days2.size >= 3) note("trail", r.time, days2.size);
    if (days2.size >= 30) note("migration", r.time, days2.size);
    for (const tool of r.tools ?? []) if (tool && !tools.has(tool)) {
      tools.add(tool);
      note("shell", r.time, tools.size);
    }
    const duration = Math.floor((r.time - first) / 6e4);
    const complex = duration >= 30 && !!r.tools?.length;
    if (complex) note("harbour", r.time, duration);
    let fleet = false;
    const list = childIntervals.get(r.session);
    if (list) {
      const crew = /* @__PURE__ */ new Set();
      let i = offset.get(r.session) ?? 0;
      while (i < list.length && list[i].to <= r.time) {
        const e = list[i++];
        if (e.from >= first) crew.add(e.child);
      }
      offset.set(r.session, i);
      fleet = crew.size >= 2;
      if (fleet) note("fleet", r.time, crew.size);
    }
    reef?.record(r, days2.size, fleet, complex, arrivals);
  }
  for (const { at, gap } of arrivals.values()) note("welcome", at, gap);
  const collected = earned.flatMap((b) => b.achievedAt && b.achievedAt <= now ? [b.achievedAt] : []).sort((a, b) => a - b);
  if (collected.length >= 10) note("fanfare", collected[9], collected.length);
  const anniversary = active && days.length >= 365 ? days.map((d) => active.get(d) ?? Infinity).sort((a, b) => a - b)[364] : void 0;
  if (anniversary !== void 0 && anniversary <= now) note("stars", anniversary, days.length);
  const points = [...longest].sort((a, b) => a - b);
  const project = (values) => (values.length <= 64 ? values : Array.from({ length: 64 }, (_, i) => values[Math.round((values.length - 1) * i / 63)])).map((day) => day - values[0]);
  const chart = project(points), sky = days.length >= 365 ? project(days.map(dayNumber)) : void 0;
  return { days: days.length, sky, events: [...proofs.values()].sort((a, b) => b.at - a.at), chart };
}

// src/engine.ts
var catalog = JSON.parse(readFileSync3(new URL("../assets/catalog.json", import.meta.url), "utf8"));
function obj2(x) {
  return x !== null && typeof x === "object" && !Array.isArray(x) ? x : {};
}
function nonempty(content) {
  return typeof content === "string" ? content.trim().length > 0 : Array.isArray(content) && content.some((v) => {
    const b = obj2(v);
    return b.type === "text" ? typeof b.text === "string" && b.text.trim().length > 0 : ["image", "audio", "file", "video"].includes(String(b.type));
  });
}
function count2(x) {
  return Number.isSafeInteger(x) && Number(x) >= 0 ? Number(x) : void 0;
}
function usage(x) {
  const u = obj2(x);
  if (count2(u.totalTokens) !== void 0) return count2(u.totalTokens);
  if (count2(u.inputTokens) === void 0 || count2(u.outputTokens) === void 0) return;
  return Number(u.inputTokens) + Number(u.outputTokens) + (count2(u.cacheReadTokens) ?? 0) + (count2(u.cacheWriteTokens) ?? 0);
}
function streamUsage2(x) {
  if (!Array.isArray(x)) return;
  let n;
  for (const v of x) {
    const b = obj2(v);
    const candidate = usage(obj2(b.chunk).usage ?? b.usage ?? obj2(b.data).usage);
    if (candidate !== void 0) n = candidate;
  }
  return n;
}
function feature(e) {
  const d = obj2(e.data);
  switch (e.type) {
    case "turn/start":
      return { turn: count2(d.turn) };
    case "turn/end": {
      const reason = obj2(d.reason);
      const webImport = reason.kind === "error" && String(obj2(reason.error).code ?? "").startsWith("DEEPSEEK_EXPORT_");
      return { turn: count2(d.turn), ...webImport ? { webImport: true } : {}, ...typeof reason.kind === "string" ? { completed: reason.kind === "completed" } : {} };
    }
    case "user/message":
      return { human: obj2(d.source).kind === "user" && nonempty(d.content) };
    case "assistant/message": {
      const n = usage(d.usage) ?? streamUsage2(d.stream), source = obj2(obj2(d.message).source);
      const webImport = source.kind === "model" && source.provider === "deepseek-chat-export";
      return { ...webImport ? { webImport: true } : {}, turn: count2(d.turn), visible: nonempty(obj2(d.message).content), ...n === void 0 ? { missing: true } : { usage: n } };
    }
    case "assistant/attempt": {
      const n = streamUsage2(d.stream);
      return n === void 0 ? { missing: true } : { usage: n };
    }
    case "compaction/summary": {
      const n = usage(d.usage);
      return { ...n === void 0 ? { missing: true } : { usage: n }, compactionId: typeof d.compactionId === "string" ? d.compactionId : void 0, turn: count2(d.turn) };
    }
    case "tool/call":
      return { name: typeof d.name === "string" ? d.name : String(obj2(d.call).name ?? "unknown"), callId: typeof d.callId === "string" ? d.callId : void 0, turn: count2(d.turn), step: count2(d.step) };
    case "tool/result": {
      const message = obj2(d.message), source = obj2(message.source);
      const blocks = Array.isArray(message.content) ? message.content.map(obj2) : [];
      const block = (message.role === void 0 || message.role === "user") && blocks.length === 1 && blocks[0]?.type === "tool-result" ? blocks[0] : void 0;
      const native = message.role === "tool" && message.toolCallId === source.callId && typeof message.isError === "boolean";
      const paired = source.kind === "tool" && typeof source.callId === "string" && (native || block?.toolCallId === source.callId);
      return { success: message.isError !== true, turn: count2(d.turn), step: count2(d.step), callId: paired ? String(source.callId) : void 0, verifiedSuccess: paired && (native ? message.isError === false : block?.isError === false) && d.error === void 0 };
    }
    case "request/header": {
      const h = obj2(d.header);
      return Array.isArray(h.tools) ? { tools: h.tools.length } : {};
    }
    case "compaction/start":
      return { owner: d.turn === null ? "standalone" : count2(d.turn) !== void 0 ? "turn:" + d.turn : void 0, turn: count2(d.turn), compactionId: typeof d.compactionId === "string" ? d.compactionId : void 0 };
    case "compaction/end":
      return { owner: d.turn === null ? "standalone" : count2(d.turn) !== void 0 ? "turn:" + d.turn : void 0, turn: count2(d.turn), success: d.error === void 0, compactionId: typeof d.compactionId === "string" ? d.compactionId : void 0 };
    default:
      return;
  }
}
var hash = (s) => createHash4("sha256").update(s).digest("hex");
var canonical = (f) => JSON.stringify(Object.fromEntries(Object.entries(f).filter(([, v]) => v !== void 0).sort(([a], [b]) => a.localeCompare(b))));
var dayMs = 864e5;
var serial = (d) => Date.parse(d + "T00:00:00Z") / dayMs;
var dateFromSerial = (n) => new Date(n * dayMs).toISOString().slice(0, 10);
var legacyCatalog = JSON.parse(readFileSync3(new URL("../assets/legacy-catalog-v2.json", import.meta.url), "utf8"));
var v3Catalog = JSON.parse(readFileSync3(new URL("../assets/legacy-catalog-v3.json", import.meta.url), "utf8"));
var v4Catalog = JSON.parse(readFileSync3(new URL("../assets/legacy-catalog-v4.json", import.meta.url), "utf8"));
var removedBadgeIds = /* @__PURE__ */ new Set(["tokens.10000", "tokens.100000"]);
var legacyFestivalDates = { "new-year": "01-01", "spring": "02-17", "dragon-boat": "06-19", "mid-autumn": "09-25", "national-day-cn": "10-01", "programmer-day": "10-24" };
function readCalendar(file) {
  const { version, timezone, dates: dates2, names } = JSON.parse(readFileSync3(file, "utf8"));
  return { version, timezone, dates: dates2, names };
}
var calendar2026 = readCalendar(new URL("../assets/calendar-2026.json", import.meta.url));
var calendar2027 = readCalendar(new URL("../assets/calendar-2027.json", import.meta.url));
var currentCalendar = { version: "CN-GLOBAL-2026-2027-v3", timezone: calendar2026.timezone, dates: {}, names: {} };
for (const season of [calendar2026, calendar2027]) {
  for (const [key, date] of Object.entries(season.dates)) {
    const id3 = "festival." + key + "." + date.slice(0, 4);
    currentCalendar.dates[id3] = date;
    currentCalendar.names[id3] = season.names[key];
  }
}
var metaSchema = z4.strictObject({ origin: z4.literal("subagent").optional(), inheritedEventCount: z4.number().int().nonnegative().safe().optional(), parentSession: z4.string().min(1).max(256).optional(), createdAt: z4.number().int().nonnegative().safe().optional() });
var minimalMeta = (meta) => {
  const value = z4.record(z4.string(), z4.unknown()).parse(meta);
  return metaSchema.parse(Object.fromEntries(Object.entries(value).filter(([key]) => ["origin", "inheritedEventCount", "parentSession", "createdAt"].includes(key))));
};
var idSchema = z4.string().min(1).max(512);
var integer = z4.number().int().nonnegative().safe();
var featureSchema = z4.strictObject({ webImport: z4.literal(true).optional(), human: z4.boolean().optional(), visible: z4.boolean().optional(), usage: integer.optional(), missing: z4.boolean().optional(), success: z4.boolean().optional(), tools: integer.optional(), name: z4.string().max(512).optional(), compactionId: z4.string().max(512).optional(), turn: integer.optional(), completed: z4.boolean().optional(), callId: z4.string().max(512).optional(), step: integer.optional(), verifiedSuccess: z4.boolean().optional(), owner: z4.string().regex(/^(standalone|turn:\d+)$/).optional() });
var factTypes = ["turn/start", "turn/end", "user/message", "assistant/message", "assistant/attempt", "compaction/summary", "tool/call", "tool/result", "request/header", "compaction/start", "compaction/end"];
var calendarSchema = z4.union([
  z4.strictObject({ version: z4.literal("CN-2026-v1"), dates: z4.record(z4.string(), z4.string()) }),
  z4.strictObject({ version: z4.enum(["CN-GLOBAL-2026-v2", "CN-GLOBAL-2026-2027-v3"]), timezone: z4.literal("Asia/Shanghai"), dates: z4.record(z4.string(), z4.string().regex(/^\d{4}-\d{2}-\d{2}$/)), names: z4.record(z4.string(), z4.string()) })
]);
var passportSchema = z4.strictObject({
  id: idSchema,
  time: integer.max(253402300799999),
  year: integer.min(1970).max(9999),
  refs: z4.array(integer).min(3).max(2e5)
});
var backupFields = { rulesVersion: z4.union([z4.literal(1), z4.literal(2), z4.literal(3), z4.literal(4), z4.literal(5), z4.literal(6)]), calendar: calendarSchema, artworkCatalogHash: z4.string().regex(/^[a-f0-9]{64}$/), profile: idSchema, timezone: z4.string().min(1).max(100), facts: z4.array(z4.strictObject({ id: idSchema, session: idSchema, seq: integer, time: integer, type: z4.enum(factTypes), feature: featureSchema })).max(2e5), sessions: z4.array(z4.strictObject({ id: idSchema, meta: z4.string().max(2048) })).max(5e4), operations: z4.array(z4.strictObject({ id: idSchema, session: idSchema, done: z4.boolean(), time: integer, clock: integer, device: idSchema, refs: z4.array(idSchema).max(1e4) })).max(1e5), awards: z4.array(z4.strictObject({ id: idSchema, time: integer })).max(1e3), ocean: oceanBackupSchema.optional() };
var backupSchema = z4.discriminatedUnion("schema", [
  z4.strictObject({ ...backupFields, schema: z4.literal(8), preferences: preferencesSchema, ocean: oceanBackupSchema, observations: z4.unknown(), personas: z4.array(passportSchema).min(1).max(16) }),
  z4.strictObject({ ...backupFields, schema: z4.literal(7), preferences: preferencesSchema, ocean: oceanBackupSchema, observations: z4.unknown() }),
  z4.strictObject({ ...backupFields, schema: z4.union([z4.literal(1), z4.literal(2), z4.literal(3), z4.literal(4)]), preferences: storedPreferencesSchema.optional() }),
  z4.strictObject({ ...backupFields, schema: z4.union([z4.literal(5), z4.literal(6)]), preferences: preferencesSchema, ocean: oceanBackupSchema })
]);
var identity = (badges) => hash(JSON.stringify(badges.map(({ id: id3, family, threshold }) => ({ id: id3, family, threshold }))));
var v5Catalog = catalog.filter((b) => b.family !== "mbti");
var v1Catalog = legacyCatalog.map((b) => ({ ...b, id: b.family === "dialogues" ? b.id.replace("dialogues.", "tasks.") : b.id, family: b.family === "dialogues" ? "tasks" : b.family }));
var initialCalendar = { version: "CN-2026-v1", dates: legacyFestivalDates };
var backupRevisions = {
  1: { catalog: v1Catalog, hash: identity(v1Catalog), calendar: initialCalendar },
  2: { catalog: legacyCatalog, hash: identity(legacyCatalog), calendar: initialCalendar },
  3: { catalog: v3Catalog, hash: identity(v3Catalog), calendar: calendar2026 },
  4: { catalog: v4Catalog, hash: identity(v4Catalog), calendar: calendar2026 },
  5: { catalog: v5Catalog, hash: identity(v5Catalog), calendar: currentCalendar },
  6: { catalog, hash: identity(catalog), calendar: currentCalendar }
};
var equalMetadata = (a, b) => {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) || Array.isArray(b)) return false;
  const left = a, right = b, keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every((k) => Object.hasOwn(right, k) && equalMetadata(left[k], right[k]));
};
function mergeFeature(type, a, b) {
  if (type === "assistant/message") {
    if (a.missing === true && a.usage === void 0 && b.usage !== void 0 && !b.missing) {
      a = { ...a, usage: b.usage };
      delete a.missing;
    }
    if (b.missing === true && b.usage === void 0 && a.usage !== void 0 && !a.missing) {
      b = { ...b, usage: a.usage };
      delete b.missing;
    }
  }
  const enrichable = ["completed", "callId", "step", "verifiedSuccess"];
  if (type === "assistant/message" || type === "turn/end") enrichable.push("webImport");
  else if (a.webImport || b.webImport) throw new Error("unexpected source marker");
  if (type === "tool/call" || type.startsWith("compaction/")) enrichable.push("turn");
  if (type === "compaction/summary") enrichable.push("compactionId");
  if (type === "compaction/start" || type === "compaction/end") enrichable.push("owner");
  const baseA = { ...a }, baseB = { ...b };
  for (const key of enrichable) {
    delete baseA[key];
    delete baseB[key];
    if (a[key] !== void 0 && b[key] !== void 0 && a[key] !== b[key]) throw new Error("canonical fact conflict");
  }
  if (canonical(baseA) !== canonical(baseB) || type !== "turn/end" && (a.completed !== void 0 || b.completed !== void 0)) throw new Error("canonical fact conflict");
  return { ...a, ...b, ...Object.fromEntries(enrichable.filter((k) => a[k] !== void 0 || b[k] !== void 0).map((k) => [k, a[k] ?? b[k]])) };
}
function withoutImportedTurns(facts) {
  const imported = /* @__PURE__ */ new Map();
  for (const f of facts) if (f.feature.webImport) imported.set(f.session, []);
  if (!imported.size) return facts;
  for (const f of facts) imported.get(f.session)?.push(f);
  const skip = /* @__PURE__ */ new Set();
  for (const list of imported.values()) {
    list.sort((a, b) => a.seq - b.seq);
    let start = 0, web = false;
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (f.type === "turn/start") {
        start = i;
        web = false;
      }
      if (f.feature.webImport && !web) {
        web = true;
        for (let j = start; j < i; j++) skip.add(list[j].id);
      }
      if (web) skip.add(f.id);
      if (f.type === "turn/end") {
        start = i + 1;
        web = false;
      }
    }
  }
  return facts.filter((f) => !skip.has(f.id));
}
var Engine = class _Engine {
  /** Host-only, on demand. Use exactly the same eligibility as the annual totals.
   * A subagent belongs to its parent task, but an independent fork does not. */
  annualUsage(year) {
    const metas = new Map(this.db.prepare("SELECT * FROM sessions").all().map((s) => [s.id, JSON.parse(s.meta)]));
    const rootOf = (id3) => {
      const seen = /* @__PURE__ */ new Set();
      let current = id3;
      while (!seen.has(current)) {
        seen.add(current);
        const m = metas.get(current);
        if (m?.origin !== "subagent" || !m.parentSession) return current;
        current = m.parentSession;
      }
      return id3;
    };
    const roots = /* @__PURE__ */ new Map(), end = this.now() + 3e5;
    const rows = withoutImportedTurns(this.facts().filter((f) => f.seq >= (metas.get(f.session)?.inheritedEventCount ?? 0)));
    return rows.flatMap(({ session, seq, time: time2, type, feature: feature2 }) => {
      if (!feature2.usage || time2 > end || Number(this.date(time2).slice(0, 4)) !== year) return [];
      const root = roots.get(session) ?? rootOf(session);
      roots.set(session, root);
      return [{ session, root, seq, time: time2, type, tokens: feature2.usage }];
    });
  }
  db;
  deviceId;
  ocean;
  now;
  file;
  options;
  cache;
  calendar;
  findFact;
  saveFact;
  constructor(file, options) {
    this.file = file;
    this.options = options;
    this.calendar = new Intl.DateTimeFormat("en-CA", { timeZone: options.timezone, year: "numeric", month: "2-digit", day: "2-digit" });
    this.now = options.now ?? Date.now;
    const existed = existsSync2(file);
    mkdirSync2(dirname2(file), { recursive: true, mode: 448 });
    this.db = new DatabaseSync(file);
    chmodSync(file, 384);
    this.db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS config(key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS facts(id TEXT PRIMARY KEY,session TEXT NOT NULL,seq INTEGER NOT NULL,time INTEGER NOT NULL,type TEXT NOT NULL,feature TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,meta TEXT NOT NULL); CREATE TABLE IF NOT EXISTS operations(id TEXT PRIMARY KEY,session TEXT NOT NULL,done INTEGER NOT NULL,time INTEGER NOT NULL,clock INTEGER NOT NULL,device TEXT NOT NULL); CREATE TABLE IF NOT EXISTS awards(id TEXT PRIMARY KEY,time INTEGER NOT NULL);");
    if (!this.db.prepare("PRAGMA table_info(operations)").all().some((c) => c.name === "refs")) this.db.exec("ALTER TABLE operations ADD COLUMN refs TEXT NOT NULL DEFAULT '[]'");
    const stored = this.config("profile");
    if (stored && stored !== options.profileId) throw new Error("profile mismatch");
    const zone = this.config("timezone");
    if (zone && zone !== options.timezone) throw new Error("timezone conflict; export before migration");
    const version = this.config("rulesVersion");
    if (version !== void 0 && !["1", "2", "3", "4", "5"].includes(version)) throw new Error("unsupported ledger rules version");
    const obsoleteGrants = this.db.prepare("SELECT COUNT(*) n FROM awards WHERE id IN ('tokens.10000','tokens.100000')").get()?.n;
    if (version !== "5" || obsoleteGrants) {
      if (existed) {
        const folder = join3(dirname2(file), "backups");
        mkdirSync2(folder, { recursive: true, mode: 448 });
        const backup = join3(folder, (version === "5" ? "before-catalog-v5-" : "before-rules-v5-") + Date.now() + "-" + randomUUID5() + ".sqlite");
        this.db.prepare("VACUUM INTO ?").run(backup);
        chmodSync(backup, 384);
      }
      this.db.exec("BEGIN IMMEDIATE");
      try {
        if (version === void 0 || version === "1") this.db.exec("DELETE FROM awards WHERE id LIKE 'tasks.%' OR id LIKE 'hidden.%'");
        for (const id3 of removedBadgeIds) this.db.prepare("DELETE FROM awards WHERE id=?").run(id3);
        this.setConfig("rulesVersion", "5");
        this.db.exec("COMMIT");
      } catch (error) {
        this.db.exec("ROLLBACK");
        this.cache = void 0;
        throw error;
      }
    }
    this.setConfig("profile", options.profileId);
    this.setConfig("timezone", options.timezone);
    this.deviceId = this.config("device") ?? randomUUID5();
    this.setConfig("device", this.deviceId);
    this.db.prepare("UPDATE config SET value=json_remove(value,'$.card') WHERE key='preferences' AND json_type(value,'$.card') IS NOT NULL").run();
    this.findFact = this.db.prepare("SELECT * FROM facts WHERE id=?");
    this.saveFact = this.db.prepare("INSERT INTO facts VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET feature=excluded.feature");
    this.db.exec("CREATE TABLE IF NOT EXISTS persona_receipts(id TEXT PRIMARY KEY, time INTEGER NOT NULL, year INTEGER NOT NULL, refs TEXT NOT NULL)");
    this.ocean = new OceanLedger(this.db, (time2) => this.date(time2), this.now);
    if (this.config("oceanCatalogCutoff") === void 0) {
      this.db.prepare("INSERT OR IGNORE INTO config VALUES (?,?)").run("oceanCatalogCutoff", String(existed ? this.now() : 0));
    }
  }
  config(key) {
    return this.db.prepare("SELECT value FROM config WHERE key=?").get(key)?.value;
  }
  setConfig(key, value) {
    this.db.prepare("INSERT OR REPLACE INTO config VALUES (?,?)").run(key, value);
  }
  backupSessions() {
    return this.db.prepare("SELECT * FROM sessions").all().map((row) => ({ id: row.id, meta: JSON.stringify(minimalMeta(JSON.parse(row.meta))) }));
  }
  date(time2) {
    return this.calendar.format(time2);
  }
  facts() {
    return this.db.prepare("SELECT * FROM facts ORDER BY time,session,seq").all().map((f) => ({ ...f, feature: JSON.parse(f.feature) }));
  }
  admitFact(f) {
    if (f.id !== f.session + ":" + f.seq) throw new Error("invalid canonical fact id");
    const prior = this.findFact.get(f.id);
    if (prior && (prior.time !== f.time || prior.type !== f.type || prior.session !== f.session || prior.seq !== f.seq)) throw new Error("canonical fact conflict");
    if (!prior && (f.feature.webImport && f.type !== "assistant/message" && f.type !== "turn/end" || f.feature.completed !== void 0 && f.type !== "turn/end")) throw new Error("canonical fact conflict");
    const value = prior ? mergeFeature(f.type, JSON.parse(String(prior.feature)), f.feature) : f.feature;
    const encoded = canonical(value);
    if (prior?.feature !== encoded) this.saveFact.run(f.id, f.session, f.seq, f.time, f.type, encoded);
  }
  /** Admit only normalized metadata and new, non-inherited events. */
  ingest(session, events, meta = {}) {
    const normalized = metaSchema.parse(Object.fromEntries(Object.entries(meta).filter(([k]) => ["origin", "inheritedEventCount", "parentSession", "createdAt"].includes(k))));
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const old = this.db.prepare("SELECT meta FROM sessions WHERE id=?").get(session);
      if (old) {
        const previous = minimalMeta(JSON.parse(old.meta));
        for (const key of Object.keys(normalized))
          if (previous[key] !== void 0 && previous[key] !== normalized[key]) throw new Error("session metadata conflict");
        const value = JSON.stringify({ ...previous, ...normalized });
        if (value !== old.meta) this.db.prepare("UPDATE sessions SET meta=? WHERE id=?").run(value, session);
      } else this.db.prepare("INSERT INTO sessions VALUES (?,?)").run(session, JSON.stringify(normalized));
      const prefix = Math.max(meta.inheritedEventCount ?? 0, old ? JSON.parse(old.meta).inheritedEventCount ?? 0 : 0);
      for (const e of events) {
        if (e.seq < prefix) continue;
        const f = feature(e);
        if (!f) continue;
        if (!Number.isSafeInteger(e.seq) || e.seq < 0 || !Number.isSafeInteger(e.time) || e.time < 0 || e.time > 253402300799999) throw new Error("invalid event metadata");
        this.admitFact({ id: session + ":" + e.seq, session, seq: e.seq, time: e.time, type: e.type, feature: f });
      }
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      this.cache = void 0;
      throw error;
    }
  }
  revision() {
    return [
      this.db.prepare("PRAGMA data_version").get()?.data_version,
      this.db.prepare("SELECT total_changes() AS n").get()?.n,
      this.date(this.now())
    ].join("/");
  }
  /** Redacted browser projection: locked hidden artwork and rules are absent. */
  view() {
    const stamp = this.revision(), now = this.now();
    if (this.cache?.revision === stamp && this.cache.from <= now && now < this.cache.until) return this.cache.view;
    return this.project(false);
  }
  // When checking an incoming receipt, reconstruct the source's own rounds.
  // An incomplete file cannot borrow missing evidence from the destination.
  evidence(historical, capture = false, source) {
    const dateCache = /* @__PURE__ */ new Map();
    const localDate = (time2) => {
      let value = dateCache.get(time2);
      if (value === void 0) {
        value = this.date(time2);
        dateCache.set(time2, value);
      }
      return value;
    };
    const now = this.now();
    const todayDate = localDate(now);
    const rows = source?.sessions ?? this.db.prepare("SELECT * FROM sessions").all();
    const metas = new Map(rows.map((s) => [s.id, JSON.parse(s.meta)]));
    if (source && (metas.size !== source.sessions.length || new Set(source.facts.map((f) => f.id)).size !== source.facts.length))
      throw Error("duplicate annual evidence");
    const original = (source?.facts ?? this.facts()).filter((f) => f.seq >= (metas.get(f.session)?.inheritedEventCount ?? 0));
    const facts = historical ? original : withoutImportedTurns(original);
    const corrected = facts.length !== original.length;
    const active = /* @__PURE__ */ new Map();
    const interactions = /* @__PURE__ */ new Set();
    const sessions = /* @__PURE__ */ new Map();
    let tokens = 0, missingUsage = 0;
    const warnings = [];
    let future = false, legacyClosure = false;
    const rounds = [];
    for (const f of facts) {
      const a = sessions.get(f.session) ?? [];
      a.push(f);
      sessions.set(f.session, a);
      tokens += f.feature.usage ?? 0;
      if (f.feature.missing) missingUsage++;
    }
    for (const [id3, unordered] of sessions) {
      const list = unordered.sort((a, b) => a.seq - b.seq);
      let pending = [];
      const isChild = metas.get(id3)?.origin === "subagent";
      let start, reply;
      let inputs = [];
      for (const f of list) {
        if (f.type === "turn/start") {
          if (start && inputs.length && reply) legacyClosure = true;
          start = f;
          reply = void 0;
          inputs = [];
        }
        if (f.type === "user/message" && f.feature.human && !isChild && start) {
          inputs.push(f);
          reply = void 0;
        }
        if (f.type === "assistant/message" && f.feature.visible && inputs.length && start && f.feature.turn === start.feature.turn) reply = f;
        if (f.type === "turn/end") {
          if (start && start.feature.turn !== void 0 && f.feature.turn === start.feature.turn && inputs.length && reply) {
            if (f.feature.completed === void 0) legacyClosure = true;
            const time2 = Math.max(f.time, reply.time, ...inputs.map((i) => i.time));
            if (time2 > now + 3e5) future = true;
            else if (f.feature.completed === true) rounds.push({ id: start.id, session: id3, startSeq: start.seq, turn: start.feature.turn, endSeq: f.seq, time: time2, inputs });
          }
          start = void 0;
          reply = void 0;
          inputs = [];
        }
        if (f.type === "turn/start" || f.type === "turn/end") pending = [];
        if (f.type === "user/message" && f.feature.human && !isChild) pending.push(f);
        if (pending.length && (f.feature.visible || f.type === "tool/result" && f.feature.success)) {
          for (const input2 of pending) {
            const d = localDate(input2.time);
            if (Math.max(input2.time, f.time) > now + 3e5 || d > todayDate) {
              future = true;
              continue;
            }
            active.set(d, Math.min(active.get(d) ?? Infinity, Math.max(input2.time, f.time)));
            interactions.add(id3);
          }
          pending = [];
        }
      }
      if (!isChild && !list.some((f) => f.type === "turn/start") && interactions.has(id3) && list.some((f) => f.feature.visible)) legacyClosure = true;
    }
    rounds.sort((a, b) => a.time - b.time || a.id.localeCompare(b.id));
    if (corrected) warnings.push("web-import");
    if (future) warnings.push("clock");
    if (missingUsage) warnings.push("usage");
    if (legacyClosure) warnings.push("dialogues");
    const dates2 = [...active.keys()].sort();
    let bestStreak = 0, run2 = 0, previous = -Infinity;
    const streakTimes = /* @__PURE__ */ new Map();
    let segment = [];
    const thresholds = catalog.filter((a) => a.family === "streak").map((a) => a.threshold);
    const maxWindow = Math.max(...thresholds);
    for (const d of dates2) {
      const n = serial(d);
      if (n !== previous + 1) segment = [];
      run2 = n === previous + 1 ? run2 + 1 : 1;
      previous = n;
      bestStreak = Math.max(bestStreak, run2);
      segment.push(active.get(d));
      if (segment.length > maxWindow) segment.shift();
      for (const threshold of thresholds) if (run2 >= threshold) {
        const at = Math.max(...segment.slice(-threshold));
        streakTimes.set(threshold, Math.min(streakTimes.get(threshold) ?? Infinity, at));
      }
    }
    const dayProofTimes = [...active.values()].sort((a, b) => a - b);
    const today = serial(todayDate);
    let streak = 0;
    if (previous >= today - 1 && previous <= today) {
      let n = previous;
      const set = new Set(dates2);
      while (set.has(dateFromSerial(n--))) streak++;
    }
    const qualified = /* @__PURE__ */ new Map();
    const award = (id3, time2) => qualified.set(id3, Math.min(qualified.get(id3) ?? Infinity, time2));
    for (const a of catalog) {
      let at;
      if (a.family === "days" && dates2.length >= a.threshold) at = dayProofTimes[a.threshold - 1];
      if (a.family === "streak" && bestStreak >= a.threshold) at = streakTimes.get(a.threshold);
      if (a.family === "tokens" && tokens >= a.threshold) {
        let n = 0;
        at = facts.find((f) => (n += f.feature.usage ?? 0) >= a.threshold)?.time;
      }
      if (a.family === "dialogues" && rounds.length >= a.threshold) at = rounds[a.threshold - 1]?.time;
      if (a.family === "festival") at = active.get(currentCalendar.dates[a.id]);
      if (at !== void 0) qualified.set(a.id, at);
    }
    const children = new Set([...metas.values()].filter((m) => m.origin === "subagent").map((m) => m.parentSession));
    const byEnd = new Map(rounds.map((r) => [r.session + ":" + r.endSeq, r]));
    const selfTool = (name3) => /whale[._-]?trail/i.test(name3);
    for (const [id3, list] of sessions) {
      const born = metas.get(id3)?.createdAt;
      const completedDays = /* @__PURE__ */ new Set();
      const compactIds = /* @__PURE__ */ new Set(), separated = /* @__PURE__ */ new Set();
      const compactions = /* @__PURE__ */ new Map();
      let completed = 0, priorHuman, tools, usedTool = false;
      let lastCompaction, bottle = false, canResume = false;
      let start = 0;
      const returning = /* @__PURE__ */ new Set(), resumeInputs = /* @__PURE__ */ new Set();
      for (let i = 0; i < list.length; i++) {
        const f = list[i], a = f.feature;
        if (f.type === "turn/start") start = i;
        if (f.type === "request/header" && a.tools !== void 0) tools ??= a.tools;
        if (f.type === "tool/call" && !String(a.name).startsWith("whale_trail")) usedTool = true;
        if (f.type === "user/message" && a.human) {
          if (priorHuman && serial(localDate(f.time)) - serial(localDate(priorHuman.time)) >= 31) returning.add(f.id);
          if (canResume) resumeInputs.add(f.id);
          priorHuman = f;
          if (lastCompaction && !bottle) for (const key of compactIds) {
            separated.add(key);
            if (separated.size > 1) break;
          }
        }
        if (a.compactionId) {
          const key = a.compactionId, proof = compactions.get(key) ?? { starts: 0, summaries: 0 };
          compactions.set(key, proof);
          if (f.type === "compaction/start") {
            proof.starts++;
            proof.start = f;
          }
          if (f.type === "compaction/summary") {
            proof.summaries++;
            proof.summary = f;
          }
          if (f.type === "compaction/end" && a.success) {
            if (separated.size > 1 || separated.size === 1 && !separated.has(key)) bottle = true;
            lastCompaction = key;
            compactIds.add(key);
            if (proof.starts === 1 && proof.summaries === 1 && proof.start.seq < proof.summary.seq && a.owner !== void 0 && proof.start.feature.owner === a.owner) canResume = true;
          }
        }
        if (f.type !== "turn/end") continue;
        const round = byEnd.get(f.id);
        if (!round) continue;
        completed++;
        for (const input2 of round.inputs) {
          const day = localDate(input2.time);
          completedDays.add(day);
          if (born !== void 0 && day.endsWith("-02-29") && localDate(born) === day && localDate(round.time) === day) award("hidden.leap-day", round.time);
          if (returning.has(input2.id)) {
            const delay2 = serial(localDate(round.time)) - serial(day);
            if (delay2 >= 0 && delay2 <= 6) award("hidden.bottle-reply", round.time);
          }
        }
        if (bottle) award("hidden.ocean-in-bottle", round.time);
        if (!children.has(id3) && completed >= 3 && completedDays.size >= 2 && (tools ?? 0) >= 5 && !usedTool) award("hidden.empty-hands", round.time);
        const meta = metas.get(id3);
        if (meta?.origin === "subagent" || meta?.parentSession) continue;
        if (resumeInputs.has(round.inputs[0].id)) award("exploration.compaction.1", round.time);
        const calls = /* @__PURE__ */ new Map(), results = /* @__PURE__ */ new Map();
        for (let j = start + 1; j < i; j++) {
          const step = list[j], feature2 = step.feature, key = feature2.callId;
          if (!key || step.seq <= round.inputs[0].seq || feature2.turn !== round.turn) continue;
          if (step.type === "tool/call" && feature2.step !== void 0 && feature2.name?.trim() && feature2.name !== "unknown" && !selfTool(feature2.name))
            calls.set(key, calls.has(key) ? null : step);
          if (step.type === "tool/result") results.set(key, results.has(key) ? null : step);
        }
        for (const [key, call] of calls) {
          const result = results.get(key);
          if (call && result && result.seq > call.seq && result.feature.step === call.feature.step && result.feature.verifiedSuccess === true) {
            (round.tools ??= []).push(call.feature.name);
            if (capture) (round.toolIds ??= []).push(call.id);
          }
        }
      }
    }
    const exploredTools = /* @__PURE__ */ new Set(), exploredSessions = /* @__PURE__ */ new Set(), revisitDates = /* @__PURE__ */ new Map();
    for (const round of rounds) {
      const meta = metas.get(round.session);
      if (meta?.origin === "subagent" || meta?.parentSession) continue;
      for (const name3 of round.tools ?? []) exploredTools.add(name3);
      exploredSessions.add(round.session);
      const dates3 = revisitDates.get(round.session) ?? /* @__PURE__ */ new Set();
      for (const input2 of round.inputs) dates3.add(localDate(input2.time));
      revisitDates.set(round.session, dates3);
      for (const n of [1, 3, 8]) if (exploredTools.size >= n) award("exploration.tools." + n, round.time);
      for (const n of [3, 10]) if (exploredSessions.size >= n) award("exploration.sessions." + n, round.time);
      for (const n of [3, 7]) if (dates3.size >= n) award("exploration.revisit." + n, round.time);
    }
    return {
      rounds,
      localDate,
      metas,
      sessions,
      facts,
      active,
      corrected,
      qualified,
      now,
      todayDate,
      dates: dates2,
      dayProofTimes,
      streak,
      bestStreak,
      tokens,
      missingUsage,
      warnings
    };
  }
  // The old projection exists only to validate historic, already paid receipts.
  // Never use it to authorize a new unlock, a new purchase, or a new stock choice.
  project(historical) {
    const {
      rounds,
      localDate,
      metas,
      sessions,
      facts,
      active,
      corrected,
      qualified,
      now,
      todayDate,
      dates: dates2,
      dayProofTimes,
      streak,
      bestStreak,
      tokens,
      missingUsage,
      warnings
    } = this.evidence(historical);
    for (const p of this.db.prepare("SELECT id,time FROM persona_receipts").all()) qualified.set(String(p.id), Number(p.time));
    const previousAwards = new Map(this.db.prepare("SELECT id,time FROM awards").all().map((row) => [String(row.id), Number(row.time)]));
    const saveAward = this.db.prepare("INSERT OR REPLACE INTO awards VALUES (?,?)");
    const earned = [], unearned = [];
    for (const badge of catalog) {
      const { id: id3, name: name3, family, threshold, value, label, asset } = badge;
      const a = { id: id3, name: name3, family, threshold, value, label, asset, ...family === "festival" ? { festivalDate: currentCalendar.dates[id3] } : {} };
      const at = qualified.get(id3);
      if (at !== void 0) {
        const first = historical || corrected || family === "mbti" ? at : Math.min(at, previousAwards.get(id3) ?? Infinity);
        if (!historical && previousAwards.get(id3) !== first) saveAward.run(id3, first);
        earned.push({ ...a, achievedAt: first, ...family === "hidden" ? {} : { how: this.how(badge) } });
      } else {
        if ((corrected || family === "mbti") && previousAwards.has(id3)) this.db.prepare("DELETE FROM awards WHERE id=?").run(id3);
        unearned.push({ ...a, asset: family === "hidden" ? "hidden-placeholder.svg" : asset, ...family === "hidden" ? {} : { how: this.how(badge) } });
      }
    }
    earned.sort((a, b) => (b.achievedAt ?? 0) - (a.achievedAt ?? 0) || a.id.localeCompare(b.id));
    const collection = collectionView(dayProofTimes, rounds.map((r) => r.time));
    if (corrected) collection.unlockedDecor = [.../* @__PURE__ */ new Set([...collection.unlockedDecor, ...this.ocean.historicalResidents()])];
    const dialogueDays = {};
    const years = voyageYears(todayDate, localDate, dates2, facts, rounds, earned, collection, this.options.timezone, now, dialogueDays);
    const growth = historical ? void 0 : createReefHistory(localDate, this.options.timezone);
    const voyage = returnVoyage({ localDate, dates: dates2, sessions, rounds, metas, earned, now, active }, growth);
    const view = { collection, years, dialogueDays, voyage, reef: growth?.history(), earned, unearned, activeDates: dates2, metrics: { days: dates2.length, streak, bestStreak, tokens, dialogues: rounds.length, missingUsage }, timezone: this.options.timezone, warnings };
    if (!historical) {
      const until = (rounds.at(-1)?.time ?? 0) > now ? rounds.find((r) => r.time > now).time : Infinity;
      this.cache = warnings.includes("clock") ? void 0 : { revision: this.revision(), view, from: now, until };
    }
    return view;
  }
  how(a) {
    switch (a.family) {
      case "mbti":
        return `\u5728\u540C\u4E00\u5E74\u5B8C\u6210\u81F3\u5C11 3 \u8F6E\u5BF9\u8BDD\uFF0C\u6253\u5F00\u8BE5\u5E74\u7684\u822A\u6D77\u56DE\u987E\u65F6\uFF0C\u5F00\u53D1\u8005\u4EBA\u683C\u4E3A ${a.value} \xB7 ${a.name}\u3002`;
      case "exploration": {
        const kind = a.id.split(".")[1];
        if (kind === "tools") return `\u5728\u6B63\u5E38\u5B8C\u6210\u7684\u9876\u5C42\u4EBA\u7C7B\u5BF9\u8BDD\u4E2D\u6210\u529F\u4F7F\u7528 ${a.threshold} \u79CD\u4E0D\u540C\u5DE5\u5177\uFF08\u4E0D\u542B\u9CB8\u8FF9\u81EA\u8EAB\uFF09\u3002`;
        if (kind === "sessions") return `\u5728 ${a.threshold} \u4E2A\u4E0D\u540C\u4F1A\u8BDD\u4E2D\u5B8C\u6210\u7531\u4F60\u53D1\u8D77\u7684\u6B63\u5E38\u5BF9\u8BDD\u3002`;
        if (kind === "revisit") return `\u5728\u540C\u4E00\u4E2A\u4F1A\u8BDD\u7684 ${a.threshold} \u4E2A\u4E0D\u540C\u81EA\u7136\u65E5\u5B8C\u6210\u6B63\u5E38\u5BF9\u8BDD\u3002`;
        return "\u6210\u529F\u5B8C\u6210\u4E00\u6B21\u4E0A\u4E0B\u6587\u538B\u7F29\u540E\uFF0C\u518D\u6B21\u53D1\u8D77\u5E76\u5B8C\u6210\u6B63\u5E38\u5BF9\u8BDD\u3002";
      }
      case "days":
        return `\u7D2F\u8BA1\u5728 ${a.threshold} \u4E2A\u81EA\u7136\u65E5\u6709\u6548\u4F7F\u7528 DeepSeek Harness\u3002`;
      case "streak":
        return `\u8FDE\u7EED ${a.threshold} \u4E2A\u81EA\u7136\u65E5\u6709\u6548\u4F7F\u7528 DeepSeek Harness\u3002`;
      case "tokens":
        return `\u7D2F\u8BA1\u83B7\u5F97\u5B8C\u6574\u7528\u91CF\u8BB0\u5F55\u7684 Token \u8FBE\u5230 ${a.threshold.toLocaleString("en-US")}\u3002`;
      case "dialogues":
        return `\u7D2F\u8BA1\u5B8C\u6210 ${a.threshold} \u8F6E\u6709\u6548\u5BF9\u8BDD\uFF1A\u4F60\u53D1\u8D77\u4E00\u6B21\u8F93\u5165\uFF0CAgent \u5B8C\u6210\u5BF9\u5E94\u56DE\u590D\uFF0C\u81EA\u52A8\u8BA1 1 \u8F6E\u3002`;
      default:
        return `\u5728 ${currentCalendar.dates[a.id]} ${currentCalendar.names[a.id]}\u6709\u6548\u4F7F\u7528\u4E00\u6B21\u3002`;
    }
  }
  /** Only an actual visit to the selected year's review can mint a stamp.
   * A character code from a UI, preview or previous year is never accepted. */
  revealPersona(year) {
    if (!Number.isInteger(year) || year < 1970 || year > Number(this.date(this.now()).slice(0, 4))) return false;
    return this.atomic(() => {
      const recent = this.cache?.revision === this.revision() ? this.cache.view : void 0;
      if (recent) {
        const y = recent.years.find((y2) => y2.year === year);
        if (!y || y.dialogues < 3) return false;
        const code = makeInsight(y).code;
        if (recent.earned.some((b) => b.family === "mbti" && b.value === code)) return false;
      }
      const { rounds, localDate, now: time2 } = this.evidence(false, true);
      const selected = rounds.filter((r) => Number(localDate(r.time).slice(0, 4)) === year);
      if (selected.length < 3 || selected.some((r) => r.time > time2)) return false;
      const id3 = this.personaId(year, time2, selected);
      if (!id3 || this.db.prepare("SELECT 1 FROM persona_receipts WHERE id=?").get(id3)) return false;
      const refs = [];
      for (const r of selected) {
        refs.push(r.session + ":" + r.endSeq);
        for (const id4 of r.toolIds ?? []) refs.push(id4);
      }
      this.keepPersona(id3, time2, year, refs);
      return true;
    });
  }
  personaId(year, time2, rounds) {
    const [annual2] = voyageYears(year + "-01-01", (at) => this.date(at), [], [], rounds, [], collectionView([], []), this.options.timezone, time2);
    const code = makeInsight(annual2).code;
    return code === "00" ? void 0 : catalog.find((b) => b.family === "mbti" && b.value === code)?.id;
  }
  keepPersona(id3, time2, year, refs) {
    this.db.prepare(`INSERT INTO persona_receipts(id,time,year,refs) VALUES (?,?,?,?)
   ON CONFLICT(id) DO UPDATE SET time=excluded.time,year=excluded.year,refs=excluded.refs
   WHERE (excluded.time,excluded.year,excluded.refs)<(time,year,refs)`).run(id3, time2, year, JSON.stringify(refs.sort()));
    this.cache = void 0;
  }
  exportPersonas(facts) {
    const rows = this.db.prepare("SELECT id,time,year,refs FROM persona_receipts ORDER BY id").all();
    if (!rows.length) return [];
    const index = new Map(facts.map((f, i) => [f.id, i]));
    return rows.map((row) => {
      const refs = JSON.parse(row.refs).map((id3) => {
        const i = index.get(id3);
        if (i === void 0) throw Error("missing annual receipt evidence");
        return i;
      });
      return { ...row, refs };
    });
  }
  importPersonas(backup) {
    const { personas: personas2, facts, awards } = backup;
    const cached = awards.filter((a) => a.id.startsWith("mbti."));
    const seen = /* @__PURE__ */ new Set(), now = this.now();
    if (cached.length !== personas2.length) throw Error("inconsistent annual awards");
    const { rounds, localDate, metas } = this.evidence(false, true, backup);
    for (const p of personas2) {
      if (seen.has(p.id) || !cached.some((a) => a.id === p.id && a.time === p.time) || p.time > now || p.year > Number(this.date(p.time).slice(0, 4))) throw Error("invalid annual receipt");
      seen.add(p.id);
      const refs = /* @__PURE__ */ new Set();
      for (const i of p.refs) {
        const f = facts[i];
        if (!f || !metas.has(f.session) || refs.has(f.id) || !(f.type === "turn/end" || f.type === "tool/call")) throw Error("invalid annual evidence");
        refs.add(f.id);
      }
      const selected = [];
      let verified = 0;
      for (const r of rounds) {
        if (!refs.has(r.session + ":" + r.endSeq)) continue;
        if (r.time > p.time || Number(localDate(r.time).slice(0, 4)) !== p.year) throw Error("invalid annual round date");
        const tools = r.tools?.filter((_, i) => refs.has(r.toolIds[i]));
        verified += 1 + (tools?.length ?? 0);
        selected.push({ ...r, tools });
      }
      if (verified !== refs.size || selected.length < 3) throw Error("unverified annual evidence");
      if (this.personaId(p.year, p.time, selected) !== p.id) throw Error("annual type does not match evidence");
      this.keepPersona(p.id, p.time, p.year, [...refs]);
    }
  }
  /** Mirror the journal in the profile without letting an observation create an award. */
  observations() {
    return verifiedSightings(JSON.parse(this.config("observations") ?? "{}"), 253402300799999);
  }
  mergeSightings(log) {
    const old = this.observations();
    const merged = joinSightings(old, verifiedSightings(log, this.now()));
    if (!isDeepStrictEqual(old, merged)) this.setConfig("observations", JSON.stringify(merged));
    return merged;
  }
  recordSightings(log) {
    return this.atomic(() => this.mergeSightings(log));
  }
  /** Rehearse the merge in an isolated copy, including local prices, layouts and valid stock receipts. */
  inspect(text) {
    const folder = mkdtempSync(join3(tmpdir(), "whale-trail-merge-"));
    const file = join3(folder, "ledger.sqlite");
    let stage;
    try {
      this.db.prepare("VACUUM INTO ?").run(file);
      const now = this.now();
      stage = new _Engine(file, { ...this.options, now: () => now });
      const before = stage.view(), walletBefore = stage.economy(before);
      const residents = settledFish(stage.preferences(before).aquarium);
      const ledger = stage.observations();
      const retainedLayout = stage.config("preferences") !== void 0;
      const stamp = hash(this.deviceId + ":" + this.revision() + ":" + hash(text));
      const facts = Number(stage.db.prepare("SELECT COUNT(*) AS n FROM facts").get()?.n);
      const after = stage.import(text), walletAfter = stage.economy(after);
      const added = Number(stage.db.prepare("SELECT COUNT(*) AS n FROM facts").get()?.n) - facts;
      const incoming = JSON.parse(JSON.parse(text).payload);
      let enriched = 0;
      for (const f of incoming.facts) {
        if (!f.feature.webImport && (f.type !== "turn/end" || f.feature.completed === void 0)) continue;
        const prior = this.findFact.get(f.id);
        if (!prior) continue;
        const value = JSON.parse(String(prior.feature));
        if (f.feature.webImport ? !value.webImport : value.completed === void 0) enriched++;
      }
      const sightings = stage.observations(), settled = settledFish(stage.preferences(after).aquarium);
      const difference = (all, known2) => all.filter((id3) => !known2.includes(id3));
      return {
        stamp,
        retainedLayout,
        daysBefore: before.metrics.days,
        daysAfter: after.metrics.days,
        dialoguesBefore: before.metrics.dialogues,
        dialoguesAfter: after.metrics.dialogues,
        observationsBefore: sightingCounts(ledger),
        observationsAfter: sightingCounts(sightings),
        earlierDates: Object.entries(ledger).filter(([id3, at]) => at !== null && (sightings[id3] ?? Infinity) < at).length,
        addedObservations: difference(Object.keys(sightings), Object.keys(ledger)),
        addedItems: difference(walletAfter.owned, walletBefore.owned),
        addedBadges: difference(after.earned.map((b) => b.id), before.earned.map((b) => b.id)),
        addedSpecies: difference(settled, residents),
        newFacts: added,
        duplicateFacts: incoming.facts.length - added,
        enrichedFacts: enriched,
        legacy: incoming.rulesVersion === 1,
        earnedBefore: before.earned.length,
        earnedAfter: after.earned.length,
        balanceBefore: walletBefore.balance,
        balanceAfter: walletAfter.balance,
        ownedBefore: walletBefore.owned.length,
        ownedAfter: walletAfter.owned.length,
        settledBefore: residents.length,
        settledAfter: settled.length
      };
    } finally {
      stage?.close();
      rmSync2(folder, { recursive: true, force: true });
    }
  }
  /** A user-requested file must restore into an empty profile, not merely parse as JSON. */
  verifiedExport() {
    const text = this.export(), view = this.view(), expected = this.economy(view);
    const folder = mkdtempSync(join3(tmpdir(), "whale-trail-verify-"));
    let stage;
    try {
      stage = new _Engine(join3(folder, "ledger.sqlite"), { ...this.options, now: () => expected.asOf });
      const restored = stage.import(text);
      const check = (engine, state) => [
        state.metrics,
        state.activeDates,
        state.earned.map((b) => b.id),
        engine.preferences(state),
        engine.observations()
      ];
      if (!isDeepStrictEqual(check(this, view), check(stage, restored)) || !isDeepStrictEqual(stage.economy(restored), expected))
        throw new Error("\u5907\u4EFD\u6062\u590D\u81EA\u68C0\u672A\u901A\u8FC7\u3002\u7EDF\u8BA1\u3001\u5E03\u666F\u6216\u4F59\u989D\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u4FDD\u7559\u672C\u673A\u8D26\u672C\u3002");
      return text;
    } finally {
      stage?.close();
      rmSync2(folder, { recursive: true, force: true });
    }
  }
  /** One transaction yields a portable fact package; legacy manual operations are never exported. */
  export() {
    return this.atomic(() => {
      const view = this.view();
      this.initializeTank(view);
      const observations = this.observations();
      const facts = this.facts(), personas2 = this.exportPersonas(facts);
      const extra = personas2.length ? { schema: 8, observations, personas: personas2 } : Object.keys(observations).length ? { schema: 7, observations } : { schema: 6 };
      const rulesVersion = personas2.length ? 6 : 5;
      const payload = JSON.stringify({ ...extra, rulesVersion, preferences: this.preferences(view), calendar: currentCalendar, artworkCatalogHash: backupRevisions[rulesVersion].hash, profile: this.options.profileId, timezone: this.options.timezone, facts, sessions: this.backupSessions(), operations: [], awards: this.db.prepare("SELECT * FROM awards").all(), ocean: this.ocean.export() });
      return JSON.stringify({ format: "dshbadge", checksum: hash(payload), payload });
    });
  }
  /** Import evidence only. V1 manual operations and task/hidden award caches cannot grant anything. */
  import(text) {
    return this.importLedger(text, true);
  }
  importLedger(text, recoverLegacyDecor) {
    if (Buffer.byteLength(text, "utf8") > 50 * 1024 * 1024) throw new Error("backup too large");
    const box = z4.strictObject({ format: z4.literal("dshbadge"), checksum: z4.string(), payload: z4.string() }).parse(JSON.parse(text));
    if (box.format !== "dshbadge" || typeof box.payload !== "string" || hash(box.payload) !== box.checksum) throw new Error("backup checksum mismatch");
    const data = backupSchema.parse(JSON.parse(box.payload));
    const legacy = data.rulesVersion === 1;
    const revision = backupRevisions[data.rulesVersion];
    const expectedRules = data.schema === 8 ? 6 : data.schema === 7 ? 5 : data.schema >= 5 ? data.schema - 1 : data.schema;
    if (expectedRules !== data.rulesVersion || data.profile !== this.options.profileId || data.timezone !== this.options.timezone || !equalMetadata(data.calendar, revision.calendar) || data.artworkCatalogHash !== revision.hash) throw new Error("backup profile, timezone or rules mismatch");
    if (data.rulesVersion >= 4 !== (data.preferences !== void 0)) throw new Error("backup preferences version mismatch");
    if (!legacy && data.operations.length) throw new Error("manual operations are not supported");
    const sourceCatalog = revision.catalog;
    for (const award of data.awards) if (!sourceCatalog.some((b) => b.id === award.id)) throw new Error("invalid award");
    let legacyChapters;
    if (recoverLegacyDecor && data.schema === 4 && !data.ocean) {
      const folder = mkdtempSync(join3(tmpdir(), "whale-ocean-legacy-"));
      let source;
      try {
        source = new _Engine(join3(folder, "ledger.sqlite"), this.options);
        legacyChapters = new Set(source.importLedger(text, false).collection.chapters.filter((c) => c.unlocked).map((c) => c.id));
      } finally {
        source?.close();
        rmSync2(folder, { recursive: true, force: true });
      }
    }
    this.db.exec("BEGIN IMMEDIATE");
    try {
      if (data.schema === 8 || data.schema === 7) this.mergeSightings(data.observations);
      for (const s of data.sessions) {
        const m = metaSchema.parse(JSON.parse(s.meta));
        const existing = this.db.prepare("SELECT meta FROM sessions WHERE id=?").get(s.id);
        if (existing) {
          const old = minimalMeta(JSON.parse(existing.meta));
          for (const key of Object.keys(m)) if (old[key] !== void 0 && old[key] !== m[key]) throw new Error("session metadata conflict");
          this.db.prepare("UPDATE sessions SET meta=? WHERE id=?").run(JSON.stringify({ ...old, ...m }), s.id);
        } else this.db.prepare("INSERT INTO sessions VALUES (?,?)").run(s.id, JSON.stringify(m));
      }
      for (const f of data.facts) this.admitFact(f);
      for (const a of data.awards) {
        const entry = sourceCatalog.find((c) => c.id === a.id);
        if (["tasks", "hidden", "dialogues", "exploration", "festival", "mbti"].includes(entry.family)) continue;
        if (removedBadgeIds.has(a.id)) continue;
        this.db.prepare("INSERT INTO awards VALUES (?,?) ON CONFLICT(id) DO UPDATE SET time=MIN(time,excluded.time)").run(a.id, a.time);
      }
      if (data.schema === 8) this.importPersonas(data);
      let view = this.view();
      this.initializeTank(view);
      if (data.rulesVersion >= 4 && data.ocean) {
        const corrected = view.warnings.includes("web-import");
        this.ocean.import(data.ocean, corrected ? this.project(true) : view);
        if (corrected) view = this.view();
      }
      if (legacyChapters) this.ocean.grandfather(view, this.now(), data.preferences?.aquarium.selected ?? [], legacyChapters);
      if (data.preferences) {
        const incoming = validatePreferences(data.preferences, view.collection.unlockedDecor, false);
        if (this.config("preferences") === void 0) {
          this.setConfig("preferences", JSON.stringify(incoming));
        } else {
          const local = this.preferences(view);
          if (local.aquarium.settled || incoming.aquarium.settled) {
            const merged = [.../* @__PURE__ */ new Set([...settledFish(local.aquarium), ...settledFish(incoming.aquarium)])];
            if (merged.length !== settledFish(local.aquarium).length) {
              local.aquarium.settled = merged;
              this.setConfig("preferences", JSON.stringify(local));
            }
          }
        }
      }
      this.ocean.execute({ type: "stock", fish: settledFish(this.preferences(view).aquarium) }, view);
      this.db.exec("COMMIT");
      return view;
    } catch (error) {
      this.db.exec("ROLLBACK");
      this.cache = void 0;
      throw error;
    }
  }
  preferences(view) {
    const stored = this.config("preferences");
    if (!stored) return defaultPreferences();
    view ??= this.view();
    return validatePreferences(JSON.parse(stored), view.collection.unlockedDecor, false);
  }
  atomic(fn) {
    this.db.exec("BEGIN IMMEDIATE");
    const prior = this.cache;
    const fresh = prior && prior.revision === this.revision();
    try {
      const result = fn();
      if (this.cache && (fresh || this.cache !== prior)) this.cache.revision = this.revision();
      this.db.exec("COMMIT");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK");
      this.cache = void 0;
      throw error;
    }
  }
  initializeTank(view) {
    this.ocean.adoptRates();
    if (this.config("oceanTankReady") !== void 0) return;
    const cutoff = Number(this.config("oceanCatalogCutoff") ?? 0);
    const raw = this.config("preferences");
    if (cutoff && raw !== void 0) {
      const old = storedPreferencesSchema.parse(JSON.parse(raw));
      this.ocean.grandfather(view, cutoff, old.aquarium.selected);
      this.ocean.execute({ type: "stock", fish: settledFish(this.preferences(view).aquarium) }, view);
    } else if (cutoff) this.ocean.grandfather(view, cutoff, []);
    this.setConfig("oceanTankReady", "1");
  }
  economy(view) {
    return this.atomic(() => {
      view ??= this.view();
      this.initializeTank(view);
      return this.ocean.view(view);
    });
  }
  /** Reuse the evidence projection while the aquarium's clock advances. */
  aquariumStatus() {
    const view = this.view();
    const economy = this.economy(view);
    return { economy, badgeCount: view.earned.length, profileId: this.options.profileId, reefStamp: reefStamp(view.reef?.look), dialogues: view.metrics.dialogues };
  }
  buyItem(item, equipped = false) {
    this.atomic(() => {
      const view = this.view();
      this.initializeTank(view);
      this.ocean.execute({ type: "buy", item }, view);
      if (equipped) this.ocean.execute({ type: "equip", item, equipped: true }, view);
    });
  }
  equipItem(item, equipped) {
    this.atomic(() => {
      const view = this.view();
      this.initializeTank(view);
      this.ocean.execute({ type: "equip", item, equipped }, view);
    });
  }
  setPreferences(input2, equipped) {
    return this.atomic(() => {
      const view = this.view();
      this.initializeTank(view);
      const value = validatePreferences(input2, view.collection.unlockedDecor, true);
      this.ocean.execute({ type: "stock", fish: settledFish(value.aquarium) }, view);
      if (equipped) this.ocean.applyLayout(equipped);
      this.setConfig("preferences", JSON.stringify(value));
      return value;
    });
  }
  close() {
    this.db.close();
  }
};

// src/local-aquarium-preview.ts
import { randomUUID as randomUUID6 } from "node:crypto";
import { existsSync as existsSync3, readFileSync as readFileSync4, renameSync as renameSync2, rmSync as rmSync3, writeFileSync as writeFileSync2 } from "node:fs";
import { join as join4 } from "node:path";
var formerDecor = new Set(SHOP_ITEMS.filter((item) => item.legacyChapterId).map((item) => item.id));
var formerSwimmers = new Set("c1-whale c1-clownfish c16-royalgramma c16-firegoby c16-banggai c16-mandarinfish c10-goby c10-hermitcrab c10-shrimp c2-ray c2-tang c17-neongoby c17-longnosehawk c17-yasha c17-lawnmowerblenny c11-butterflyfish c11-damselfish c11-cleanerwrasse c18-chromis c18-anthias c18-pajamacardinal c18-zebradart c3-turtle c3-sardines c3-seahorse c19-flameangel c19-coralbeauty c19-sixline c19-orchiddottyback c12-pufferfish c12-lionfish c12-moray c12-cuttlefish c4-dolphin c4-moonfish c4-jellyfish c20-orangefilefish c20-raccoonbutterfly c20-boxfish c20-pipefish c13-gardeneel c13-eagleray c5-humpback c5-manta c5-nautilus c14-barracuda c14-sunfish c14-sawfish c14-octopus c6-orca c6-lanternfish c6-squid c7-spermwhale c7-hammerhead c7-flyingfish c8-bluewhale c8-whaleshark c8-oarfish c9-beluga c9-coelacanth c9-tuna".split(" "));
var allDecor = CHAPTERS.flatMap((chapter2) => chapter2.rewards);
var decorIds = new Set(allDecor);
function checkSelection(aquarium) {
  if (aquarium.selected.some((id3) => !decorIds.has(id3))) throw new Error("unknown preview decor");
  return { ...aquarium, selected: [...new Set(aquarium.selected)] };
}
var LocalAquariumPreview = class {
  marker;
  settings;
  constructor(directory) {
    this.marker = join4(directory, "aquarium-preview.enabled");
    this.settings = join4(directory, "aquarium-preview.json");
  }
  read(defaults2) {
    if (!existsSync3(this.marker)) return void 0;
    try {
      const raw = JSON.parse(readFileSync4(this.settings, "utf8"));
      if (raw?.catalogVersion === 2) return checkSelection(storedAquariumSchema.parse(raw.aquarium));
      const aquarium = storedAquariumSchema.parse(raw);
      const swimmers = aquarium.selected.filter((id3) => !formerDecor.has(id3));
      const oldFull = aquarium.selected.length === formerSwimmers.size + formerDecor.size && [...formerSwimmers, ...formerDecor].every((id3) => aquarium.selected.includes(id3));
      return checkSelection({ ...aquarium, selected: oldFull ? [...allDecor] : swimmers });
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.warn("[whale-trail] Invalid local aquarium preview settings; using the full collection.");
      }
      return { ...defaults2, enabled: true, selected: [...allDecor] };
    }
  }
  save(value) {
    if (!existsSync3(this.marker)) throw new Error("local aquarium preview is disabled");
    const aquarium = checkSelection(preferencesSchema.shape.aquarium.parse(value));
    const temporary = this.settings + "." + randomUUID6() + ".tmp";
    try {
      writeFileSync2(temporary, JSON.stringify({ catalogVersion: 2, aquarium }), { flag: "wx", mode: 384 });
      renameSync2(temporary, this.settings);
    } finally {
      rmSync3(temporary, { force: true });
    }
  }
};

// src/daily.ts
var coats = ["ginger", "tabby", "calico", "cow", "black"];
var collars = ["none", "collar", "bow", "hat"];
var toys = ["none", "bed", "box", "yarn", "wand"];
var motions = ["stretch", "hair", "read", "note", "tea", "sit", "paint", "watch", "sunset", "yawn", "nap", "whale", "badge", "fish", "welcome", "sleep", "groom", "catstretch", "light", "paw", "brush", "tease", "chase", "snuggle", "together", "gift", "celebrate", "signal"];

// src/remote.ts
import { z as z5 } from "zod";
import { createTypertRemoteInfo } from "@deepseek-ai/dsh-typert-protocol/remote-info";
var time = z5.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
var partnerOptions = z5.strictObject({
  coat: z5.enum(coats),
  collar: z5.enum(collars),
  toy: z5.enum(toys),
  port: z5.boolean(),
  rare: z5.boolean().optional(),
  motion: z5.enum(motions).optional(),
  size: z5.union([z5.literal(1), z5.literal(2), z5.literal(3)]),
  locked: z5.boolean(),
  passthrough: z5.boolean(),
  topmost: z5.boolean(),
  english: z5.boolean(),
  reduced: z5.boolean(),
  outfit: z5.enum(outfits),
  seasonal: z5.boolean(),
  sky: z5.enum(["auto", "off", "clear", "overcast", "rain", "snow", "aurora", "meteor", "plankton", "bloom", "whales"]),
  lighting: z5.enum(["auto", "dawn", "day", "dusk", "night"]),
  offwork: z5.boolean(),
  agent: z5.boolean(),
  quiet: z5.boolean(),
  quietStart: time,
  quietEnd: time,
  offworkAt: z5.array(z5.number().int().nonnegative()).max(32)
});
var requestSchema = z5.discriminatedUnion("type", [
  z5.strictObject({ type: z5.literal("snapshot") }),
  z5.strictObject({ type: z5.literal("review-year"), profile: z5.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), year: z5.number().int().min(1970).max(9999) }),
  z5.strictObject({ type: z5.literal("year-letter"), profile: z5.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), year: z5.number().int().min(1970).max(9999), english: z5.boolean(), ticket: z5.string().uuid().optional() }),
  z5.strictObject({ type: z5.literal("year-spend"), profile: z5.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), year: z5.number().int().min(1970).max(9999) }),
  z5.strictObject({ type: z5.literal("sprite"), digest: z5.string().regex(/^[a-f0-9]{64}$/) }),
  z5.strictObject({
    type: z5.literal("partner"),
    profile: z5.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
    action: z5.enum(partnerActions),
    options: partnerOptions.optional(),
    focusMinutes: z5.number().int().min(0).max(180).optional()
  }),
  z5.strictObject({ type: z5.literal("badge-art"), ids: z5.array(z5.string().min(1).max(128)).max(96) }),
  z5.strictObject({ type: z5.literal("aquarium-status") }),
  z5.strictObject({ type: z5.literal("buy-item"), itemId: z5.string().min(1).max(128), equipped: z5.boolean().optional() }),
  z5.strictObject({ type: z5.literal("equip-item"), itemId: z5.string().min(1).max(128), equipped: z5.boolean() }),
  z5.strictObject({ type: z5.literal("set-aquarium"), aquarium: z5.unknown(), equipped: z5.array(z5.string().min(1).max(128)).max(128).optional() }),
  z5.strictObject({ type: z5.literal("preferences"), preferences: z5.unknown() }),
  z5.strictObject({ type: z5.literal("preview-aquarium"), aquarium: z5.unknown() }),
  z5.strictObject({ type: z5.literal("backup") }),
  z5.strictObject({
    type: z5.literal("sync-journal"),
    profile: z5.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
    observations: z5.record(z5.string().regex(/^[a-z0-9:-]{1,80}$/), z5.number().int().positive().nullable())
  }),
  z5.strictObject({ type: z5.literal("list-backups"), profile: z5.string().regex(/^[a-zA-Z0-9_-]{1,80}$/) }),
  z5.strictObject({ type: z5.literal("inspect-local"), profile: z5.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), id: z5.string().uuid() }),
  z5.strictObject({ type: z5.literal("restore-local"), profile: z5.string().regex(/^[a-zA-Z0-9_-]{1,80}$/), id: z5.string().uuid(), stamp: z5.string().regex(/^[0-9a-f]{64}$/) }),
  z5.strictObject({ type: z5.literal("inspect"), text: z5.string().max(50 * 1024 * 1024) }),
  z5.strictObject({ type: z5.literal("restore"), stamp: z5.string().regex(/^[0-9a-f]{64}$/).optional(), text: z5.string().max(50 * 1024 * 1024) })
]);
var input = { mode: "strict", typeSymbol: "dsh-whale-trail#Request", create: () => requestSchema, jsonSchema: z5.toJSONSchema(requestSchema) };
var TYPERT_REMOTE = createTypertRemoteInfo({ package: "dsh-whale-trail", methods: { "whaleTrail/request": { service: "whaleTrail", invocation: { kind: "direct" }, parameters: [{ name: "request", source: "json", codec: input, strictCodec: input }], result: { mode: "strict", typeSymbol: "dsh-whale-trail#Response", create: () => z5.json() } } } }, z5);

// src/history.ts
import { createHash as createHash5 } from "node:crypto";
import { setImmediate as setImmediate2 } from "node:timers/promises";
var HistoryCursors = class {
  get;
  put;
  constructor(db) {
    db.exec("CREATE TABLE IF NOT EXISTS history_cursor(session TEXT PRIMARY KEY, revision TEXT NOT NULL, nextSeq INTEGER NOT NULL)");
    this.get = db.prepare("SELECT revision,nextSeq FROM history_cursor WHERE session=?");
    this.put = db.prepare("INSERT OR REPLACE INTO history_cursor VALUES (?,?,?)");
  }
  plan(row) {
    const revision = typeof row.revision === "string" && row.revision ? createHash5("sha256").update(row.revision).digest("hex") : "";
    const prior = this.get.get(row.header.id);
    const next = Number(prior?.nextSeq ?? 0);
    if (row.eventCount !== void 0 && row.eventCount < next) return { revision, offset: 0, skip: false };
    return { revision, offset: next, skip: !!revision && prior?.revision === revision && (row.eventCount === void 0 || row.eventCount === next) };
  }
  save(id3, revision, next) {
    this.put.run(id3, revision, next);
  }
};
async function scanHistory(persistence, ingest, stopped, cursors) {
  let failures = 0;
  let rows;
  try {
    rows = await persistence.list();
  } catch {
    return { failures: 1 };
  }
  let yieldedAt = performance.now();
  for (const row of rows) {
    if (performance.now() - yieldedAt > 12) {
      await setImmediate2();
      yieldedAt = performance.now();
    }
    if (stopped()) break;
    if (row.formatStatus === "migration-required") {
      failures++;
      continue;
    }
    let handle;
    try {
      const plan = cursors?.plan(row);
      if (plan?.skip) continue;
      handle = await persistence.open(row.header.id, "read");
      const offset = Math.max(plan?.offset ?? 0, handle.inheritedEventCount ?? 0);
      const { events } = await handle.read(offset);
      if (stopped()) break;
      ingest(row.header.id, events, { ...handle.header, inheritedEventCount: handle.inheritedEventCount });
      const reader = handle;
      handle = void 0;
      await reader.close();
      if (!stopped() && cursors && plan) {
        const contiguous = events.every((event, index) => event.seq === offset + index);
        if (contiguous) cursors.save(row.header.id, plan.revision, offset + events.length);
      }
    } catch {
      failures++;
    } finally {
      if (handle) try {
        await handle.close();
      } catch {
        failures++;
      }
    }
  }
  return { failures };
}

// src/index.ts
var name2 = "whale-trail";
var inject = ["sessionPersistence", "typert", "typertGateway"];
var Config = z6.object({ dataRoot: z6.string().default(join5(homedir2(), ".dsh-whale-trail")), profileId: z6.string().default("personal"), timezone: z6.string().default("Asia/Shanghai"), scanHistory: z6.boolean().default(true) });
function backupFailure(error) {
  const detail = error instanceof Error ? error.message : "";
  if (detail.includes("checksum")) return new Error("\u5907\u4EFD\u6821\u9A8C\u548C\u4E0D\u5339\u914D\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F\u3002\u8BF7\u4ECE\u539F\u8BBE\u5907\u91CD\u65B0\u5BFC\u51FA\u3002");
  if (detail.includes("preview changed")) return new Error("\u5907\u4EFD\u9884\u89C8\u5DF2\u8FC7\u671F\uFF0C\u672C\u673A\u8FDB\u5EA6\u53D1\u751F\u53D8\u5316\u3002\u8BF7\u91CD\u65B0\u9884\u89C8\u518D\u5408\u5E76\u3002");
  if (detail.includes("too large")) return new Error("\u5907\u4EFD\u8D85\u8FC7 50 MiB\uFF0C\u65E0\u6CD5\u5B89\u5168\u6062\u590D\u3002\u8BF7\u4FDD\u7559\u539F\u59CB\u8D26\u672C\u3002");
  if (detail.includes("profile, timezone or rules")) return new Error("\u5907\u4EFD\u7684\u6863\u6848\u3001\u65F6\u533A\u6216\u89C4\u5219\u7248\u672C\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u786E\u8BA4\u5DF2\u9009\u62E9\u76F8\u540C\u6863\u6848\u5E76\u66F4\u65B0\u9CB8\u8FF9\u3002");
  if (detail.includes("conflict")) return new Error("\u540C\u4E00\u6761\u4F7F\u7528\u8BB0\u5F55\u5728\u4E24\u4EFD\u6863\u6848\u4E2D\u51B2\u7A81\uFF0C\u672A\u5408\u5E76\u3002\u8BF7\u6838\u5BF9\u539F\u59CB\u5907\u4EFD\u3002");
  if (/^(海洋商店|备份恢复自检|两台设备|同一笔海洋|备份的商品|历史商品|金币不足|请先购买|需要先获得|当前不在)/.test(detail)) return new Error(detail);
  if (error instanceof Error && "code" in error) return new Error("\u65E0\u6CD5\u5B8C\u6210\u5907\u4EFD\u8BFB\u5199\uFF0C\u8BF7\u68C0\u67E5\u672C\u673A\u78C1\u76D8\u7A7A\u95F4\u548C\u6587\u4EF6\u6743\u9650\u3002");
  return new Error("\u5907\u4EFD\u5185\u5BB9\u6216\u7248\u672C\u4E0D\u53D7\u652F\u6301\uFF0C\u672A\u66F4\u6539\u672C\u673A\u8FDB\u5EA6\u3002\u8BF7\u4F7F\u7528\u5B8C\u6574\u7684 .dshbadge \u6587\u4EF6\u3002");
}
var _request_dec, _a, _init;
var WhaleTrail = class extends (_a = TypertRemoteService, _request_dec = [Remote], _a) {
  constructor(ctx, config) {
    super(ctx, "whaleTrail", { namespace: "whaleTrail" });
    __runInitializers(_init, 5, this);
    __publicField(this, "annual");
    __publicField(this, "letters");
    __publicField(this, "checkpoints");
    __publicField(this, "canCheckpoint", false);
    __publicField(this, "engine");
    __publicField(this, "partner");
    __publicField(this, "newReef");
    __publicField(this, "aquariumPreview");
    __publicField(this, "ready");
    __publicField(this, "stopped", false);
    __publicField(this, "historyErrors", 0);
    __publicField(this, "writeError");
    __publicField(this, "art", /* @__PURE__ */ new Map());
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(config.profileId)) throw new Error("whale-trail: invalid profileId");
    const profileDirectory = join5(resolve(config.dataRoot), "profiles", config.profileId);
    this.aquariumPreview = new LocalAquariumPreview(profileDirectory);
    this.newReef = !existsSync4(join5(profileDirectory, "whale-trail.sqlite"));
    this.engine = new Engine(join5(profileDirectory, "whale-trail.sqlite"), { profileId: config.profileId, timezone: config.timezone });
    this.letters = new AnnualLetter(ctx);
    this.annual = new AnnualPricing(config.scanHistory ? ctx.sessionPersistence : void 0, () => this.stopped);
    this.checkpoints = new BackupStore(this.engine);
    this.partner = new PartnerHost(config.profileId, config.timezone, () => {
      const view = this.engine.view();
      return wardrobe(view.earned, this.engine.economy(view).owned, { chapters: view.collection.chapters.filter((x) => x.unlocked).length, days: view.metrics.days, dates: view.activeDates });
    });
    ctx.on("session/event", ((session, event) => {
      if (this.stopped) return;
      try {
        this.engine.ingest(session.id, [event], { ...session.header, inheritedEventCount: session.inheritedEventCount });
      } catch (error) {
        this.writeError = error instanceof Error ? error : new Error(String(error));
        ctx.logger.warn("whale-trail: live ledger update failed; badge reads will report an error");
      }
      try {
        this.checkpoints.activity();
        this.partner.observe(session, event);
        if (event.type === "turn/end") {
          if (this.canCheckpoint && !this.writeError) this.checkpoints.schedule();
          const view = this.engine.view();
          this.partner.progress(view.metrics.days, view.earned.length);
        }
      } catch {
        ctx.logger.warn("whale-trail: skipped an unavailable companion reminder");
      }
    }));
    this.ready = (config.scanHistory ? this.scan(ctx) : Promise.resolve()).catch((error) => {
      this.writeError = error instanceof Error ? error : new Error(String(error));
      ctx.logger.warn("whale-trail: history initialization failed");
    });
    void this.ready.then(() => {
      this.canCheckpoint = !this.stopped && !this.writeError && !this.historyErrors;
      if (this.canCheckpoint) this.checkpoints.schedule();
    });
    ctx.effect(() => async () => {
      this.stopped = true;
      this.letters.stop();
      this.checkpoints.stop();
      this.partner.stop();
      try {
        await this.ready;
      } finally {
        this.engine.close();
      }
    }, "whale-trail: ledger lifetime");
  }
  async scan(ctx) {
    const cursors = new HistoryCursors(this.engine.db);
    const result = await scanHistory(ctx.sessionPersistence, (id3, events, meta) => this.engine.ingest(id3, events, meta), () => this.stopped, cursors);
    this.historyErrors = result.failures;
  }
  snapshot() {
    const view = this.engine.view();
    const preferences = this.engine.preferences(view);
    this.partner.progress(view.metrics.days, view.earned.length, settledFish(preferences.aquarium));
    const previewAquarium = this.aquariumPreview.read(preferences.aquarium);
    const warnings = this.historyErrors ? [...view.warnings, "history"] : view.warnings;
    return {
      ...view,
      warnings,
      backupInfo: { journal: this.engine.observations(), failed: this.checkpoints.failed, incomplete: !!this.historyErrors },
      newReef: this.newReef,
      partner: this.partner.status(),
      profileId: this.engine.options.profileId,
      economy: this.engine.economy(view),
      art: {},
      preferences,
      ...previewAquarium ? { previewAquarium } : {}
    };
  }
  artwork(ids3) {
    const view = this.engine.view(), requested = new Set(ids3);
    const art = {};
    for (const badge of [...view.earned, ...view.unearned]) {
      if (!requested.has(badge.id) || badge.asset === "hidden-placeholder.svg") continue;
      let image = this.art.get(badge.id);
      if (!image) {
        const bytes = readFileSync5(new URL("../assets/web/" + badge.id + ".webp", import.meta.url));
        image = "data:image/webp;base64," + bytes.toString("base64");
        this.art.set(badge.id, image);
      }
      art[badge.id] = image;
    }
    return { type: "art", art };
  }
  restore(text, stamp) {
    const preview = this.engine.inspect(text);
    if (stamp && stamp !== preview.stamp) throw Error("preview changed");
    this.checkpoints.beforeMerge();
    this.engine.import(text);
  }
  async request(request) {
    await this.ready;
    if (this.stopped) throw new Error("whale-trail: disposed");
    const r = requestSchema.parse(request);
    if (r.type === "sprite") return loadSprite(r.digest);
    if (r.type === "partner") {
      if (r.profile !== this.engine.options.profileId) throw Error("Whale Trail profile changed");
      return this.partner.request(r.action, r.options, r.focusMinutes);
    }
    if (this.writeError) throw new Error("\u9CB8\u8FF9\u672C\u673A\u8D26\u672C\u8BFB\u53D6\u5F02\u5E38\uFF0C\u8BF7\u91CD\u542F Harness \u540E\u518D\u8BD5\u3002");
    if (!this.historyErrors && ["snapshot", "aquarium-status", "sync-journal"].includes(r.type)) this.checkpoints.schedule();
    switch (r.type) {
      case "review-year": {
        if (r.profile !== this.engine.options.profileId) throw Error("Whale Trail profile changed");
        if (this.engine.revealPersona(r.year) && !this.historyErrors) this.checkpoints.schedule();
        break;
      }
      case "year-letter": {
        if (r.profile !== this.engine.options.profileId) throw Error("Whale Trail profile changed");
        const y = this.engine.view().years.find((item) => item.year === r.year);
        if (!y) return null;
        return r.ticket ? this.letters.compose(y, r.english, r.ticket) : this.letters.preview(y, r.english);
      }
      case "year-spend": {
        if (r.profile !== this.engine.options.profileId) throw Error("Whale Trail profile changed");
        return this.annual.read(r.year, this.engine.annualUsage(r.year));
      }
      case "badge-art":
        return this.artwork(r.ids);
      case "aquarium-status":
        return this.engine.aquariumStatus();
      case "set-aquarium": {
        const preferences = this.engine.setPreferences({ aquarium: r.aquarium }, r.equipped);
        const view = this.engine.view();
        this.partner.progress(view.metrics.days, view.earned.length, settledFish(preferences.aquarium));
        return { preferences, partner: this.partner.status(), ...this.engine.aquariumStatus() };
      }
      case "buy-item":
        this.engine.buyItem(r.itemId, r.equipped);
        break;
      case "equip-item":
        this.engine.equipItem(r.itemId, r.equipped);
        break;
      case "snapshot":
        break;
      case "preferences":
        this.engine.setPreferences(r.preferences);
        break;
      case "preview-aquarium":
        this.aquariumPreview.save(r.aquarium);
        break;
      case "list-backups":
      case "inspect-local":
      case "restore-local":
      case "sync-journal": {
        if (r.profile !== this.engine.options.profileId) throw Error("Whale Trail profile changed");
        try {
          if (r.type === "list-backups") return { entries: this.checkpoints.list(), failed: this.checkpoints.failed };
          if (r.type === "sync-journal") return { journal: this.engine.recordSightings(r.observations) };
          const text = this.checkpoints.read(r.id);
          if (r.type === "inspect-local") return { preview: this.engine.inspect(text) };
          this.restore(text, r.stamp);
        } catch (error) {
          throw backupFailure(error);
        }
        break;
      }
      case "backup":
      case "inspect":
      case "restore": {
        try {
          if (r.type === "backup") return { type: "backup", text: this.engine.verifiedExport() };
          if (r.type === "inspect") return { type: "preview", preview: this.engine.inspect(r.text) };
          this.restore(r.text, r.stamp);
        } catch (error) {
          throw backupFailure(error);
        }
        break;
      }
    }
    return { type: "view", data: this.snapshot() };
  }
};
_init = __decoratorStart(_a);
__decorateElement(_init, 1, "request", _request_dec, WhaleTrail);
__decoratorMetadata(_init, WhaleTrail);
function apply(ctx, config) {
  new WhaleTrail(ctx, config);
}
export {
  Config,
  WhaleTrail,
  apply,
  inject,
  name2 as name
};
//# sourceMappingURL=index.js.map
