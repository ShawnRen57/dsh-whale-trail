var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name2, symbol) => (symbol = Symbol[name2]) ? symbol : Symbol.for("Symbol." + name2);
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj2, key, value) => key in obj2 ? __defProp(obj2, key, { enumerable: true, configurable: true, writable: true, value }) : obj2[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)];
var __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"];
var __expectFn = (fn) => fn !== void 0 && typeof fn !== "function" ? __typeError("Function expected") : fn;
var __decoratorContext = (kind, name2, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name: name2, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) });
var __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]);
var __runInitializers = (array, flags, self, value) => {
  for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
};
var __decorateElement = (array, flags, name2, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16);
  var j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5];
  var initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = []);
  var desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name2]() {
    return __privateGet(this, extra);
  }, set [name2](x) {
    return __privateSet(this, extra, x);
  } }, name2));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name2) : __name(target, name2);
  for (var i = decorators.length - 1; i >= 0; i--) {
    ctx = __decoratorContext(k, name2, done = {}, array[3], extraInitializers);
    if (k) {
      ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name2 in x };
      if (k ^ 3) access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name2];
      if (k > 2) access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name2] = y;
    }
    it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1;
    if (k ^ 4 || it === void 0) __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it);
    else if (typeof it !== "object" || it === null) __typeError("Object expected");
    else __expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn);
  }
  return k || __decoratorMetadata(array, target), desc && __defProp(target, name2, desc), p ? k ^ 4 ? extra : desc : target;
};
var __publicField = (obj2, key, value) => __defNormalProp(obj2, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj2, member, msg) => member.has(obj2) || __typeError("Cannot " + msg);
var __privateIn = (member, obj2) => Object(obj2) !== obj2 ? __typeError('Cannot use the "in" operator on this value') : member.has(obj2);
var __privateGet = (obj2, member, getter) => (__accessCheck(obj2, member, "read from private field"), getter ? getter.call(obj2) : member.get(obj2));
var __privateSet = (obj2, member, value, setter) => (__accessCheck(obj2, member, "write to private field"), setter ? setter.call(obj2, value) : member.set(obj2, value), value);
var __privateMethod = (obj2, member, method) => (__accessCheck(obj2, member, "access private method"), method);

// src/index.ts
import { homedir } from "node:os";
import { join as join3, resolve } from "node:path";
import { readFileSync as readFileSync3, mkdirSync as mkdirSync2, writeFileSync as writeFileSync2, renameSync as renameSync2 } from "node:fs";
import { dirname as dirname2 } from "node:path";
import { randomUUID as randomUUID4 } from "node:crypto";
import { Remote, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";
import z5 from "@deepseek-ai/schemastery";

// src/engine.ts
import { DatabaseSync } from "node:sqlite";
import { createHash, randomUUID as randomUUID2 } from "node:crypto";
import { mkdirSync, readFileSync, chmodSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { z as z3 } from "zod";

// src/ocean-ledger.ts
import { randomUUID } from "node:crypto";
import { z as z2 } from "zod";

// src/collection.ts
import { z } from "zod";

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
function chapter(id2, name2, days, dialogues, species) {
  return { id: id2, name: name2, days, dialogues, rewards: [...species, ...additionalRewards(id2)].map((kind) => id2 + "-" + kind) };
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
var preferencesSchema = z.strictObject({ aquarium: z.strictObject({ enabled: z.boolean(), visibilityChosen: z.boolean().optional(), selected: z.array(z.string().max(100)).max(COLLECTION_SIZE), density: z.number().int().min(1).max(100), speed: z.number().min(0.1).max(3), color: z.string().regex(/^#[0-9a-fA-F]{6}$/), reducedMotion: z.boolean() }) });
var retiredDecor = /* @__PURE__ */ new Set(["c15-anglerfish", "c15-vampiresquid"]);
var storedAquariumSchema = preferencesSchema.shape.aquarium.extend({
  selected: z.array(z.string().max(100)).max(COLLECTION_SIZE + retiredDecor.size).transform((ids2) => ids2.filter((id2) => !retiredDecor.has(id2)))
});
var storedPreferencesSchema = preferencesSchema.extend({
  aquarium: storedAquariumSchema,
  // Version 1 persisted a signature and a badge selection alongside the tank.
  card: z.strictObject({ badgeIds: z.array(z.string().max(100)).max(5), signature: z.string().max(120) }).optional()
}).transform(({ aquarium }) => ({ aquarium }));
var defaultPreferences = () => ({ aquarium: { enabled: false, selected: [], density: 24, speed: 1, color: "#67c7d8", reducedMotion: false } });
function validatePreferences(input2, unlocked, strict) {
  const p = (strict ? preferencesSchema : storedPreferencesSchema).parse(input2);
  const allowedDecor = new Set(unlocked);
  if (strict && p.aquarium.selected.some((id2) => !allowedDecor.has(id2))) throw new Error("locked decor: choose unlocked rewards");
  const selected = [...new Set(p.aquarium.selected)].filter((id2) => allowedDecor.has(id2));
  return { aquarium: { ...p.aquarium, selected } };
}
function collectionView(dayProofTimes, roundTimes) {
  const chapters = CHAPTERS.map((c) => {
    const unlocked = dayProofTimes.length >= c.days && roundTimes.length >= c.dialogues;
    return { ...c, rewards: [...c.rewards], unlocked, ...unlocked ? { completedAt: Math.max(dayProofTimes[c.days - 1], roundTimes[c.dialogues - 1]) } : {}, progress: { days: Math.min(dayProofTimes.length, c.days), dialogues: Math.min(roundTimes.length, c.dialogues) } };
  });
  return { chapters, unlockedDecor: chapters.filter((c) => c.unlocked).flatMap((c) => c.rewards) };
}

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
var historicalRates = new Map(CHAPTERS.flatMap((chapter2) => chapter2.rewards.map((id2) => {
  let variety = 0;
  for (const letter of id2) variety = (variety * 31 + letter.charCodeAt(0)) % 5;
  return [id2, chapterRates[chapter2.id] + variety];
})));
var legacyFishCoinRate = (id2) => historicalRates.get(id2) ?? 0;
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
var rates = new Map(CHAPTERS.flatMap((chapter2) => chapter2.rewards.map((id2) => [id2, earningPower[chapter2.id]])));
var fishCoinRate = (id2) => rates.get(id2) ?? 0;
var RATE_SCALE = 32;
function tankCoinRate(ids2) {
  const powers = Array.from(new Set(ids2), fishCoinRate).filter((x) => x > 0).sort((a, b) => b - a);
  const ticks = powers.reduce((sum, power, i) => sum + power * (i < 8 ? 32 : i < 24 ? 8 : i < 56 ? 4 : 1), 0);
  return ticks / RATE_SCALE;
}

// src/shop-catalog.ts
var make = ([id2, name2, enName, price, slot, description, enDescription]) => ({ id: id2, name: name2, enName, price, slot, description, enDescription });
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

// src/ocean-ledger.ts
var id = z2.string().min(1).max(128);
var ids = z2.array(id).max(2048);
var actionSchema = z2.discriminatedUnion("type", [
  z2.strictObject({ type: z2.literal("stock"), fish: ids, edition: z2.literal(3).optional() }),
  z2.strictObject({ type: z2.literal("collect") }),
  z2.strictObject({ type: z2.literal("buy"), item: id, edition: z2.literal(3).optional(), paid: z2.int().nonnegative().optional() }),
  z2.strictObject({ type: z2.literal("equip"), item: id, equipped: z2.boolean() }),
  z2.strictObject({ type: z2.literal("legacy"), items: ids, equipped: ids })
]);
var recordSchema = z2.strictObject({ id: z2.uuid(), at: z2.int().nonnegative(), order: z2.int().min(0), action: actionSchema });
var entriesSchema = z2.array(recordSchema).max(1e5);
var oldEntries = entriesSchema.refine((records) => records.every((r) => !("edition" in r.action)));
var oceanBackupSchema = z2.discriminatedUnion("version", [
  z2.strictObject({ version: z2.literal(1), entries: oldEntries }),
  z2.strictObject({ version: z2.literal(2), entries: oldEntries, creditedThrough: z2.int().nonnegative().optional() }),
  z2.strictObject({ version: z2.literal(3), entries: entriesSchema, creditedThrough: z2.int().nonnegative().optional(), legacyThrough: z2.int().nonnegative() })
]);
var byId = new Map(SHOP_ITEMS.map((item) => [item.id, item]));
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
    display: /* @__PURE__ */ new Map()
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
  const fish = new Map(view.collection.chapters.filter((c) => c.unlocked).flatMap((c) => c.rewards.map((id2) => [id2, c.completedAt])));
  return { chapters, fish, badges: new Map(view.earned.map((b) => [b.id, b.achievedAt])) };
}
function allowedAt(grants, id2, at) {
  return (grants.get(id2) ?? Infinity) <= at;
}
function itemFor(id2) {
  const item = byId.get(id2);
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
      if (item.startsOn && day < item.startsOn || item.endsOn && day > item.endsOn)
        throw new Error("\u5F53\u524D\u4E0D\u5728\u8FD9\u4EF6\u5546\u54C1\u7684\u53D1\u552E\u65E5\u671F\u5185");
    }
    if (item.badgeId && !allowedAt(grants.badges, item.badgeId, at)) throw new Error("\u9700\u8981\u5148\u83B7\u5F97\u8FD9\u4EF6\u5546\u54C1\u5BF9\u5E94\u7684\u9650\u5B9A\u5FBD\u7AE0");
  }
  apply(w, entry) {
    const { at, order, action } = entry;
    advance(w, at);
    w.order = order;
    if (action.type === "stock") {
      w.fish = sorted(action.fish.filter((id2) => fishCoinRate(id2) > 0));
      w.rate = tankCoinRate(w.fish);
      w.legacyRate = action.edition === 3 ? 0 : w.fish.reduce((sum, id2) => sum + legacyFishCoinRate(id2), 0);
      return;
    }
    if (action.type === "collect") return;
    if (action.type === "legacy") {
      for (const id2 of action.items) {
        const item2 = itemFor(id2);
        if (item2.legacyChapterId) w.owned.add(id2);
      }
      for (const id2 of action.equipped) {
        const item2 = itemFor(id2);
        if (w.owned.has(id2) && item2.legacyChapterId) w.display.set(item2.slot, id2);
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
    } else {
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
      equipped: sorted(w.display.values())
    };
  }
  add(w, action) {
    const at = Math.max(this.creditedThrough(), w.at, Math.floor(this.now()));
    const entry = { id: randomUUID(), at, order: at === w.at ? w.order + 1 : 0, action };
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
      if (action.fish.some((id2) => !grants.fish.has(id2))) throw new Error("\u53EA\u80FD\u653E\u5165\u771F\u5B9E\u89E3\u9501\u7684\u6D77\u6D0B\u751F\u7269");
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
  /** Only chapters that were earned by the migration date supply grandfathered decor. */
  grandfather(view, cutoff, selected, eligible) {
    const grants = entitlements(view), w = this.load();
    const items = SHOP_ITEMS.filter((item) => item.legacyChapterId && (!eligible || eligible.has(item.legacyChapterId)) && allowedAt(grants.chapters, item.legacyChapterId, cutoff) && !w.owned.has(item.id)).map((item) => item.id);
    if (items.length) this.add(w, { type: "legacy", items, equipped: selected.filter((id2) => items.includes(id2)) });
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
      const known = this.db.prepare("SELECT 1 FROM ocean_events WHERE id=?").get(entry.id);
      if (!known) {
        if (entry.at > this.now() + 3e5) throw new Error("\u6D77\u6D0B\u5546\u5E97\u5B58\u6863\u65F6\u949F\u8D85\u524D\uFF0C\u8BF7\u6838\u5BF9\u8BBE\u5907\u65F6\u95F4");
        const a = entry.action;
        if (a.type === "stock" && a.fish.some((id2) => !allowedAt(grants.fish, id2, entry.at))) continue;
        if (a.type === "legacy" && [...a.items, ...a.equipped].some((id2) => {
          const chapter2 = itemFor(id2).legacyChapterId;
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

// src/engine.ts
var catalog = JSON.parse(readFileSync(new URL("../assets/catalog.json", import.meta.url), "utf8"));
function obj(x) {
  return x !== null && typeof x === "object" && !Array.isArray(x) ? x : {};
}
function nonempty(content) {
  return typeof content === "string" ? content.trim().length > 0 : Array.isArray(content) && content.some((v) => {
    const b = obj(v);
    return b.type === "text" ? typeof b.text === "string" && b.text.trim().length > 0 : ["image", "audio", "file", "video"].includes(String(b.type));
  });
}
function count(x) {
  return Number.isSafeInteger(x) && Number(x) >= 0 ? Number(x) : void 0;
}
function usage(x) {
  const u = obj(x);
  if (count(u.totalTokens) !== void 0) return count(u.totalTokens);
  if (count(u.inputTokens) === void 0 || count(u.outputTokens) === void 0) return;
  return Number(u.inputTokens) + Number(u.outputTokens) + (count(u.cacheReadTokens) ?? 0) + (count(u.cacheWriteTokens) ?? 0);
}
function streamUsage(x) {
  if (!Array.isArray(x)) return;
  let n;
  for (const v of x) {
    const b = obj(v);
    const candidate = usage(obj(b.chunk).usage ?? b.usage ?? obj(b.data).usage);
    if (candidate !== void 0) n = candidate;
  }
  return n;
}
function feature(e) {
  const d = obj(e.data);
  switch (e.type) {
    case "turn/start":
      return { turn: count(d.turn) };
    case "turn/end":
      return { turn: count(d.turn), ...typeof obj(d.reason).kind === "string" ? { completed: obj(d.reason).kind === "completed" } : {} };
    case "user/message":
      return { human: obj(d.source).kind === "user" && nonempty(d.content) };
    case "assistant/message": {
      const n = usage(d.usage);
      return { turn: count(d.turn), visible: nonempty(obj(d.message).content), ...n === void 0 ? { missing: true } : { usage: n } };
    }
    case "assistant/attempt": {
      const n = streamUsage(d.stream);
      return n === void 0 ? { missing: true } : { usage: n };
    }
    case "compaction/summary": {
      const n = usage(d.usage);
      return { ...n === void 0 ? { missing: true } : { usage: n }, compactionId: typeof d.compactionId === "string" ? d.compactionId : void 0, turn: count(d.turn) };
    }
    case "tool/call":
      return { name: typeof d.name === "string" ? d.name : String(obj(d.call).name ?? "unknown"), callId: typeof d.callId === "string" ? d.callId : void 0, turn: count(d.turn), step: count(d.step) };
    case "tool/result": {
      const message = obj(d.message), source = obj(message.source);
      const blocks = Array.isArray(message.content) ? message.content.map(obj) : [];
      const block = (message.role === void 0 || message.role === "user") && blocks.length === 1 && blocks[0]?.type === "tool-result" ? blocks[0] : void 0;
      const native = message.role === "tool" && message.toolCallId === source.callId && typeof message.isError === "boolean";
      const paired = source.kind === "tool" && typeof source.callId === "string" && (native || block?.toolCallId === source.callId);
      return { success: message.isError !== true, turn: count(d.turn), step: count(d.step), callId: paired ? String(source.callId) : void 0, verifiedSuccess: paired && (native ? message.isError === false : block?.isError === false) && d.error === void 0 };
    }
    case "request/header": {
      const h = obj(d.header);
      return Array.isArray(h.tools) ? { tools: h.tools.length } : {};
    }
    case "compaction/start":
      return { owner: d.turn === null ? "standalone" : count(d.turn) !== void 0 ? "turn:" + d.turn : void 0, turn: count(d.turn), compactionId: typeof d.compactionId === "string" ? d.compactionId : void 0 };
    case "compaction/end":
      return { owner: d.turn === null ? "standalone" : count(d.turn) !== void 0 ? "turn:" + d.turn : void 0, turn: count(d.turn), success: d.error === void 0, compactionId: typeof d.compactionId === "string" ? d.compactionId : void 0 };
    default:
      return;
  }
}
var hash = (s) => createHash("sha256").update(s).digest("hex");
var canonical = (f) => JSON.stringify(Object.fromEntries(Object.entries(f).filter(([, v]) => v !== void 0).sort(([a], [b]) => a.localeCompare(b))));
var dayMs = 864e5;
var serial = (d) => Date.parse(d + "T00:00:00Z") / dayMs;
var dateFromSerial = (n) => new Date(n * dayMs).toISOString().slice(0, 10);
var legacyCatalog = JSON.parse(readFileSync(new URL("../assets/legacy-catalog-v2.json", import.meta.url), "utf8"));
var v3Catalog = JSON.parse(readFileSync(new URL("../assets/legacy-catalog-v3.json", import.meta.url), "utf8"));
var v4Catalog = JSON.parse(readFileSync(new URL("../assets/legacy-catalog-v4.json", import.meta.url), "utf8"));
var removedBadgeIds = /* @__PURE__ */ new Set(["tokens.10000", "tokens.100000"]);
var legacyFestivalDates = { "new-year": "01-01", "spring": "02-17", "dragon-boat": "06-19", "mid-autumn": "09-25", "national-day-cn": "10-01", "programmer-day": "10-24" };
function readCalendar(file) {
  const { version, timezone, dates, names } = JSON.parse(readFileSync(file, "utf8"));
  return { version, timezone, dates, names };
}
var calendar2026 = readCalendar(new URL("../assets/calendar-2026.json", import.meta.url));
var calendar2027 = readCalendar(new URL("../assets/calendar-2027.json", import.meta.url));
var currentCalendar = { version: "CN-GLOBAL-2026-2027-v3", timezone: calendar2026.timezone, dates: {}, names: {} };
for (const season of [calendar2026, calendar2027]) {
  for (const [key, date] of Object.entries(season.dates)) {
    const id2 = "festival." + key + "." + date.slice(0, 4);
    currentCalendar.dates[id2] = date;
    currentCalendar.names[id2] = season.names[key];
  }
}
var metaSchema = z3.strictObject({ origin: z3.literal("subagent").optional(), inheritedEventCount: z3.number().int().nonnegative().safe().optional(), parentSession: z3.string().min(1).max(256).optional(), createdAt: z3.number().int().nonnegative().safe().optional() });
var minimalMeta = (meta) => {
  const value = z3.record(z3.string(), z3.unknown()).parse(meta);
  return metaSchema.parse(Object.fromEntries(Object.entries(value).filter(([key]) => ["origin", "inheritedEventCount", "parentSession", "createdAt"].includes(key))));
};
var idSchema = z3.string().min(1).max(512);
var integer = z3.number().int().nonnegative().safe();
var featureSchema = z3.strictObject({ human: z3.boolean().optional(), visible: z3.boolean().optional(), usage: integer.optional(), missing: z3.boolean().optional(), success: z3.boolean().optional(), tools: integer.optional(), name: z3.string().max(512).optional(), compactionId: z3.string().max(512).optional(), turn: integer.optional(), completed: z3.boolean().optional(), callId: z3.string().max(512).optional(), step: integer.optional(), verifiedSuccess: z3.boolean().optional(), owner: z3.string().regex(/^(standalone|turn:\d+)$/).optional() });
var factTypes = ["turn/start", "turn/end", "user/message", "assistant/message", "assistant/attempt", "compaction/summary", "tool/call", "tool/result", "request/header", "compaction/start", "compaction/end"];
var calendarSchema = z3.union([
  z3.strictObject({ version: z3.literal("CN-2026-v1"), dates: z3.record(z3.string(), z3.string()) }),
  z3.strictObject({ version: z3.enum(["CN-GLOBAL-2026-v2", "CN-GLOBAL-2026-2027-v3"]), timezone: z3.literal("Asia/Shanghai"), dates: z3.record(z3.string(), z3.string().regex(/^\d{4}-\d{2}-\d{2}$/)), names: z3.record(z3.string(), z3.string()) })
]);
var backupFields = { rulesVersion: z3.union([z3.literal(1), z3.literal(2), z3.literal(3), z3.literal(4), z3.literal(5)]), calendar: calendarSchema, artworkCatalogHash: z3.string().regex(/^[a-f0-9]{64}$/), profile: idSchema, timezone: z3.string().min(1).max(100), facts: z3.array(z3.strictObject({ id: idSchema, session: idSchema, seq: integer, time: integer, type: z3.enum(factTypes), feature: featureSchema })).max(2e5), sessions: z3.array(z3.strictObject({ id: idSchema, meta: z3.string().max(2048) })).max(5e4), operations: z3.array(z3.strictObject({ id: idSchema, session: idSchema, done: z3.boolean(), time: integer, clock: integer, device: idSchema, refs: z3.array(idSchema).max(1e4) })).max(1e5), awards: z3.array(z3.strictObject({ id: idSchema, time: integer })).max(1e3), ocean: oceanBackupSchema.optional() };
var backupSchema = z3.discriminatedUnion("schema", [
  z3.strictObject({ ...backupFields, schema: z3.union([z3.literal(1), z3.literal(2), z3.literal(3), z3.literal(4)]), preferences: storedPreferencesSchema.optional() }),
  z3.strictObject({ ...backupFields, schema: z3.union([z3.literal(5), z3.literal(6)]), preferences: preferencesSchema, ocean: oceanBackupSchema })
]);
var identity = (badges) => hash(JSON.stringify(badges.map(({ id: id2, family, threshold }) => ({ id: id2, family, threshold }))));
var catalogHash = identity(catalog);
var v1Catalog = legacyCatalog.map((b) => ({ ...b, id: b.family === "dialogues" ? b.id.replace("dialogues.", "tasks.") : b.id, family: b.family === "dialogues" ? "tasks" : b.family }));
var initialCalendar = { version: "CN-2026-v1", dates: legacyFestivalDates };
var backupRevisions = {
  1: { catalog: v1Catalog, hash: identity(v1Catalog), calendar: initialCalendar },
  2: { catalog: legacyCatalog, hash: identity(legacyCatalog), calendar: initialCalendar },
  3: { catalog: v3Catalog, hash: identity(v3Catalog), calendar: calendar2026 },
  4: { catalog: v4Catalog, hash: identity(v4Catalog), calendar: calendar2026 },
  5: { catalog, hash: catalogHash, calendar: currentCalendar }
};
var equalMetadata = (a, b) => {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) || Array.isArray(b)) return false;
  const left = a, right = b, keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every((k) => Object.hasOwn(right, k) && equalMetadata(left[k], right[k]));
};
function mergeFeature(type, a, b) {
  const enrichable = ["completed", "callId", "step", "verifiedSuccess"];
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
var Engine = class _Engine {
  db;
  deviceId;
  ocean;
  now;
  file;
  options;
  hudCache;
  constructor(file, options) {
    this.file = file;
    this.options = options;
    new Intl.DateTimeFormat("en-CA", { timeZone: options.timezone }).format();
    this.now = options.now ?? Date.now;
    const existed = existsSync(file);
    mkdirSync(dirname(file), { recursive: true, mode: 448 });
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
        const folder = join(dirname(file), "backups");
        mkdirSync(folder, { recursive: true, mode: 448 });
        const backup = join(folder, (version === "5" ? "before-catalog-v5-" : "before-rules-v5-") + Date.now() + "-" + randomUUID2() + ".sqlite");
        this.db.prepare("VACUUM INTO ?").run(backup);
        chmodSync(backup, 384);
      }
      this.db.exec("BEGIN IMMEDIATE");
      try {
        if (version === void 0 || version === "1") this.db.exec("DELETE FROM awards WHERE id LIKE 'tasks.%' OR id LIKE 'hidden.%'");
        for (const id2 of removedBadgeIds) this.db.prepare("DELETE FROM awards WHERE id=?").run(id2);
        this.setConfig("rulesVersion", "5");
        this.db.exec("COMMIT");
      } catch (error) {
        this.db.exec("ROLLBACK");
        throw error;
      }
    }
    this.setConfig("profile", options.profileId);
    this.setConfig("timezone", options.timezone);
    this.deviceId = this.config("device") ?? randomUUID2();
    this.setConfig("device", this.deviceId);
    this.db.prepare("UPDATE config SET value=json_remove(value,'$.card') WHERE key='preferences' AND json_type(value,'$.card') IS NOT NULL").run();
    this.ocean = new OceanLedger(this.db, (time) => this.date(time), this.now);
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
  date(time) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: this.options.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(time);
  }
  facts() {
    return this.db.prepare("SELECT * FROM facts ORDER BY time,session,seq").all().map((f) => ({ ...f, feature: JSON.parse(f.feature) }));
  }
  admitFact(f) {
    if (f.id !== f.session + ":" + f.seq) throw new Error("invalid canonical fact id");
    const prior = this.db.prepare("SELECT * FROM facts WHERE id=?").get(f.id);
    if (prior && (prior.time !== f.time || prior.type !== f.type || prior.session !== f.session || prior.seq !== f.seq)) throw new Error("canonical fact conflict");
    const value = prior ? mergeFeature(f.type, JSON.parse(String(prior.feature)), f.feature) : mergeFeature(f.type, f.feature, f.feature);
    this.db.prepare("INSERT INTO facts VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET feature=excluded.feature").run(f.id, f.session, f.seq, f.time, f.type, canonical(value));
  }
  /** Admit only normalized metadata and new, non-inherited events. */
  ingest(session, events, meta = {}) {
    const normalized = metaSchema.parse(Object.fromEntries(Object.entries(meta).filter(([k]) => ["origin", "inheritedEventCount", "parentSession", "createdAt"].includes(k))));
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const old = this.db.prepare("SELECT meta FROM sessions WHERE id=?").get(session);
      if (old) {
        const previous = minimalMeta(JSON.parse(old.meta));
        for (const key of Object.keys(normalized)) if (previous[key] !== void 0 && previous[key] !== normalized[key]) throw new Error("session metadata conflict");
        this.db.prepare("UPDATE sessions SET meta=? WHERE id=?").run(JSON.stringify({ ...previous, ...normalized }), session);
      } else this.db.prepare("INSERT INTO sessions VALUES (?,?)").run(session, JSON.stringify(normalized));
      for (const e of events) {
        if (e.seq < Math.max(meta.inheritedEventCount ?? 0, old ? JSON.parse(old.meta).inheritedEventCount ?? 0 : 0)) continue;
        const f = feature(e);
        if (!f) continue;
        if (!Number.isSafeInteger(e.seq) || e.seq < 0 || !Number.isFinite(e.time)) throw new Error("invalid event metadata");
        this.admitFact({ id: session + ":" + e.seq, session, seq: e.seq, time: e.time, type: e.type, feature: f });
      }
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }
  /** Redacted browser projection: locked hidden artwork and rules are absent. */
  view() {
    const dateCache = /* @__PURE__ */ new Map();
    const localDate = (time) => {
      let value = dateCache.get(time);
      if (value === void 0) {
        value = this.date(time);
        dateCache.set(time, value);
      }
      return value;
    };
    const now = this.now();
    const todayDate = localDate(now);
    const facts = this.facts();
    const metas = new Map(this.db.prepare("SELECT * FROM sessions").all().map((s) => [s.id, JSON.parse(s.meta)]));
    const active = /* @__PURE__ */ new Map();
    const interactions = /* @__PURE__ */ new Map();
    const sessions = /* @__PURE__ */ new Map();
    let tokens = 0, missingUsage = 0;
    const warnings = [];
    let future = false, legacyClosure = false;
    const rounds = [];
    for (const f of facts) {
      if (f.seq < (metas.get(f.session)?.inheritedEventCount ?? 0)) continue;
      const a = sessions.get(f.session) ?? [];
      a.push(f);
      sessions.set(f.session, a);
      tokens += f.feature.usage ?? 0;
      if (f.feature.missing) missingUsage++;
    }
    for (const [id2, unordered] of sessions) {
      const list = unordered.sort((a, b) => a.seq - b.seq);
      let pending = [];
      const isChild = metas.get(id2)?.origin === "subagent";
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
            const time = Math.max(f.time, reply.time, ...inputs.map((i) => i.time));
            if (time > now + 3e5) future = true;
            else if (f.feature.completed === true) rounds.push({ id: start.id, session: id2, startSeq: start.seq, turn: start.feature.turn, endSeq: f.seq, time, inputs });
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
            const a = interactions.get(id2) ?? [];
            if (!a.some((v) => v.id === input2.id)) a.push(input2);
            interactions.set(id2, a);
          }
          pending = [];
        }
      }
      if (!isChild && !list.some((f) => f.type === "turn/start") && interactions.has(id2) && list.some((f) => f.feature.visible)) legacyClosure = true;
    }
    rounds.sort((a, b) => a.time - b.time || a.id.localeCompare(b.id));
    if (future) warnings.push("clock");
    if (missingUsage) warnings.push("usage");
    if (legacyClosure) warnings.push("dialogues");
    const dates = [...active.keys()].sort();
    let bestStreak = 0, run = 0, previous = -Infinity;
    const streakTimes = /* @__PURE__ */ new Map();
    let segment = [];
    const thresholds = catalog.filter((a) => a.family === "streak").map((a) => a.threshold);
    const maxWindow = Math.max(...thresholds);
    for (const d of dates) {
      const n = serial(d);
      if (n !== previous + 1) segment = [];
      run = n === previous + 1 ? run + 1 : 1;
      previous = n;
      bestStreak = Math.max(bestStreak, run);
      segment.push(active.get(d));
      if (segment.length > maxWindow) segment.shift();
      for (const threshold of thresholds) if (run >= threshold) {
        const at = Math.max(...segment.slice(-threshold));
        streakTimes.set(threshold, Math.min(streakTimes.get(threshold) ?? Infinity, at));
      }
    }
    const dayProofTimes = [...active.values()].sort((a, b) => a - b);
    const today = serial(todayDate);
    let streak = 0;
    if (previous >= today - 1 && previous <= today) {
      let n = previous;
      const set = new Set(dates);
      while (set.has(dateFromSerial(n--))) streak++;
    }
    const qualified = /* @__PURE__ */ new Map();
    const award = (id2, time) => qualified.set(id2, Math.min(qualified.get(id2) ?? Infinity, time));
    for (const a of catalog) {
      let at;
      if (a.family === "days" && dates.length >= a.threshold) at = dayProofTimes[a.threshold - 1];
      if (a.family === "streak" && bestStreak >= a.threshold) at = streakTimes.get(a.threshold);
      if (a.family === "tokens" && tokens >= a.threshold) {
        let n = 0;
        at = facts.find((f) => (n += f.feature.usage ?? 0) >= a.threshold)?.time;
      }
      if (a.family === "dialogues" && rounds.length >= a.threshold) at = rounds[a.threshold - 1]?.time;
      if (a.family === "festival") at = active.get(currentCalendar.dates[a.id]);
      if (at !== void 0) qualified.set(a.id, at);
    }
    for (const round of rounds) {
      const list = (sessions.get(round.session) ?? []).filter((f) => f.seq <= round.endSeq);
      const humans = list.filter((f) => f.type === "user/message" && f.feature.human);
      const priorRounds = rounds.filter((r) => r.session === round.session && r.endSeq <= round.endSeq);
      const completedHumans = priorRounds.flatMap((r) => r.inputs);
      const born = metas.get(round.session)?.createdAt;
      if (born !== void 0 && round.inputs.some((h) => {
        const d = localDate(h.time);
        return d.endsWith("-02-29") && localDate(born) === d && localDate(round.time) === d;
      })) award("hidden.leap-day", round.time);
      const compactions = list.filter((f) => f.type === "compaction/end" && f.feature.success && f.feature.compactionId);
      const ids2 = new Set(compactions.map((c) => c.feature.compactionId));
      if (ids2.size >= 2 && compactions.some((c, i) => compactions.slice(i + 1).some((n) => n.feature.compactionId !== c.feature.compactionId && humans.some((h) => h.seq > c.seq && h.seq < n.seq)))) award("hidden.ocean-in-bottle", round.time);
      if (humans.some((h, i) => {
        if (!i || !round.inputs.some((v) => v.id === h.id)) return false;
        const gap = serial(localDate(h.time)) - serial(localDate(humans[i - 1].time));
        const delay = serial(localDate(round.time)) - serial(localDate(h.time));
        return gap >= 31 && delay >= 0 && delay <= 6;
      })) award("hidden.bottle-reply", round.time);
      const child = [...metas.values()].some((m) => m.origin === "subagent" && m.parentSession === round.session);
      const header = list.find((f) => f.type === "request/header" && f.feature.tools !== void 0);
      if (!child && priorRounds.length >= 3 && new Set(completedHumans.map((h) => localDate(h.time))).size >= 2 && (header?.feature.tools ?? 0) >= 5 && !list.some((f) => f.type === "tool/call" && !String(f.feature.name).startsWith("whale_trail"))) award("hidden.empty-hands", round.time);
    }
    const exploredTools = /* @__PURE__ */ new Set(), exploredSessions = /* @__PURE__ */ new Set(), revisitDates = /* @__PURE__ */ new Map();
    const selfTool = (name2) => /whale[._-]?trail/i.test(name2);
    for (const round of rounds) {
      const meta = metas.get(round.session);
      if (meta?.origin === "subagent" || meta?.parentSession) continue;
      const list = sessions.get(round.session) ?? [];
      const inside = list.filter((f) => f.seq > round.inputs[0].seq && f.seq < round.endSeq && f.feature.turn === round.turn);
      const calls = inside.filter((f) => f.type === "tool/call" && f.feature.callId && f.feature.step !== void 0 && f.feature.name?.trim() && f.feature.name !== "unknown" && !selfTool(f.feature.name));
      for (const call of calls) {
        const matches = calls.filter((c) => c.feature.callId === call.feature.callId);
        const results = inside.filter((f) => f.type === "tool/result" && f.feature.callId === call.feature.callId);
        if (matches.length === 1 && results.length === 1) {
          const result = results[0];
          if (result.seq > call.seq && result.feature.step === call.feature.step && result.feature.verifiedSuccess === true) exploredTools.add(call.feature.name);
        }
      }
      exploredSessions.add(round.session);
      const dates2 = revisitDates.get(round.session) ?? /* @__PURE__ */ new Set();
      for (const input2 of round.inputs) dates2.add(localDate(input2.time));
      revisitDates.set(round.session, dates2);
      for (const n of [1, 3, 8]) if (exploredTools.size >= n) award("exploration.tools." + n, round.time);
      for (const n of [3, 10]) if (exploredSessions.size >= n) award("exploration.sessions." + n, round.time);
      for (const n of [3, 7]) if (dates2.size >= n) award("exploration.revisit." + n, round.time);
      const before = list.filter((f) => f.seq < round.inputs[0].seq);
      for (const end of before.filter((f) => f.type === "compaction/end" && f.feature.success && f.feature.compactionId)) {
        const starts = before.filter((f) => f.type === "compaction/start" && f.feature.compactionId === end.feature.compactionId && f.seq < end.seq && f.feature.owner !== void 0 && f.feature.owner === end.feature.owner);
        const summaries = before.filter((f) => f.type === "compaction/summary" && f.feature.compactionId === end.feature.compactionId);
        if (starts.length === 1 && summaries.length === 1 && summaries[0].seq > starts[0].seq && summaries[0].seq < end.seq) award("exploration.compaction.1", round.time);
      }
    }
    const earned = [], unearned = [];
    for (const badge of catalog) {
      const { id: id2, name: name2, family, threshold, value, label, asset } = badge;
      const a = { id: id2, name: name2, family, threshold, value, label, asset, ...family === "festival" ? { festivalDate: currentCalendar.dates[id2] } : {} };
      const at = qualified.get(id2);
      if (at !== void 0) {
        this.db.prepare("INSERT INTO awards VALUES (?,?) ON CONFLICT(id) DO UPDATE SET time=MIN(time,excluded.time)").run(id2, at);
        const first = Number(this.db.prepare("SELECT time FROM awards WHERE id=?").get(id2)?.time ?? at);
        earned.push({ ...a, achievedAt: first, ...family === "hidden" ? {} : { how: this.how(badge) } });
      } else unearned.push({ ...a, asset: family === "hidden" ? "hidden-placeholder.svg" : asset, ...family === "hidden" ? {} : { how: this.how(badge) } });
    }
    earned.sort((a, b) => (b.achievedAt ?? 0) - (a.achievedAt ?? 0) || a.id.localeCompare(b.id));
    return { collection: collectionView(dayProofTimes, rounds.map((r) => r.time)), earned, unearned, activeDates: dates, metrics: { days: dates.length, streak, bestStreak, tokens, dialogues: rounds.length, missingUsage }, timezone: this.options.timezone, warnings };
  }
  how(a) {
    switch (a.family) {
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
  /** Validate a merge in an isolated temporary database before presenting counts. */
  inspect(text) {
    const folder = mkdtempSync(join(tmpdir(), "whale-trail-merge-"));
    let stage;
    try {
      stage = new _Engine(join(folder, "ledger.sqlite"), this.options);
      stage.import(this.export());
      const before = stage.view();
      const facts = Number(stage.db.prepare("SELECT COUNT(*) AS n FROM facts").get()?.n);
      const known = new Set(stage.facts().filter((f) => f.type === "turn/end" && f.feature.completed !== void 0).map((f) => f.id));
      const after = stage.import(text);
      const added = Number(stage.db.prepare("SELECT COUNT(*) AS n FROM facts").get()?.n) - facts;
      const incoming = JSON.parse(JSON.parse(text).payload);
      const enriched = incoming.facts.filter((f) => f.type === "turn/end" && f.feature.completed !== void 0 && !known.has(f.id) && this.db.prepare("SELECT id FROM facts WHERE id=?").get(f.id)).length;
      return { newFacts: added, duplicateFacts: incoming.facts.length - added, enrichedFacts: enriched, legacy: incoming.rulesVersion === 1, earnedBefore: before.earned.length, earnedAfter: after.earned.length };
    } finally {
      stage?.close();
      rmSync(folder, { recursive: true, force: true });
    }
  }
  /** One transaction yields a portable fact package; legacy manual operations are never exported. */
  export() {
    return this.atomic(() => {
      const view = this.view();
      this.initializeTank(view);
      const payload = JSON.stringify({ schema: 6, rulesVersion: 5, preferences: this.preferences(view), calendar: currentCalendar, artworkCatalogHash: catalogHash, profile: this.options.profileId, timezone: this.options.timezone, facts: this.facts(), sessions: this.backupSessions(), operations: [], awards: this.db.prepare("SELECT * FROM awards").all(), ocean: this.ocean.export() });
      return JSON.stringify({ format: "dshbadge", checksum: hash(payload), payload });
    });
  }
  /** Import evidence only. V1 manual operations and task/hidden award caches cannot grant anything. */
  import(text) {
    return this.importLedger(text, true);
  }
  importLedger(text, recoverLegacyDecor) {
    if (text.length > 50 * 1024 * 1024) throw new Error("backup too large");
    const box = z3.strictObject({ format: z3.literal("dshbadge"), checksum: z3.string(), payload: z3.string() }).parse(JSON.parse(text));
    if (box.format !== "dshbadge" || typeof box.payload !== "string" || hash(box.payload) !== box.checksum) throw new Error("backup checksum mismatch");
    const data = backupSchema.parse(JSON.parse(box.payload));
    const legacy = data.rulesVersion === 1;
    const revision = backupRevisions[data.rulesVersion];
    const expectedRules = data.schema >= 5 ? data.schema - 1 : data.schema;
    if (expectedRules !== data.rulesVersion || data.profile !== this.options.profileId || data.timezone !== this.options.timezone || !equalMetadata(data.calendar, revision.calendar) || data.artworkCatalogHash !== revision.hash) throw new Error("backup profile, timezone or rules mismatch");
    if (data.rulesVersion >= 4 !== (data.preferences !== void 0)) throw new Error("backup preferences version mismatch");
    if (!legacy && data.operations.length) throw new Error("manual operations are not supported");
    const sourceCatalog = revision.catalog;
    for (const award of data.awards) if (!sourceCatalog.some((b) => b.id === award.id)) throw new Error("invalid award");
    let legacyChapters;
    if (recoverLegacyDecor && data.schema === 4 && !data.ocean) {
      const folder = mkdtempSync(join(tmpdir(), "whale-ocean-legacy-"));
      let source;
      try {
        source = new _Engine(join(folder, "ledger.sqlite"), this.options);
        legacyChapters = new Set(source.importLedger(text, false).collection.chapters.filter((c) => c.unlocked).map((c) => c.id));
      } finally {
        source?.close();
        rmSync(folder, { recursive: true, force: true });
      }
    }
    this.db.exec("BEGIN IMMEDIATE");
    try {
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
        if (["tasks", "hidden", "dialogues", "exploration", "festival"].includes(entry.family)) continue;
        if (removedBadgeIds.has(a.id)) continue;
        this.db.prepare("INSERT INTO awards VALUES (?,?) ON CONFLICT(id) DO UPDATE SET time=MIN(time,excluded.time)").run(a.id, a.time);
      }
      const view = this.view();
      this.initializeTank(view);
      if (data.rulesVersion >= 4 && data.ocean) this.ocean.import(data.ocean, view);
      if (legacyChapters) this.ocean.grandfather(view, this.now(), data.preferences?.aquarium.selected ?? [], legacyChapters);
      if (data.preferences && this.config("preferences") === void 0)
        this.setConfig("preferences", JSON.stringify(validatePreferences(data.preferences, view.collection.unlockedDecor, false)));
      this.ocean.execute({ type: "stock", fish: this.preferences(view).aquarium.selected }, view);
      this.db.exec("COMMIT");
      return view;
    } catch (error) {
      this.db.exec("ROLLBACK");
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
    try {
      const result = fn();
      this.db.exec("COMMIT");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK");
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
      this.ocean.execute({ type: "stock", fish: this.preferences(view).aquarium.selected }, view);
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
    const revision = () => [
      this.db.prepare("PRAGMA data_version").get()?.data_version,
      this.db.prepare("SELECT total_changes() AS n").get()?.n,
      this.date(this.now())
    ].join("/");
    const stamp = revision();
    const view = this.hudCache?.revision === stamp ? this.hudCache.view : this.view();
    const economy = this.economy(view);
    if (!view.warnings.includes("clock")) this.hudCache = { revision: revision(), view };
    return { economy, badgeCount: view.earned.length, profileId: this.options.profileId };
  }
  buyItem(item) {
    this.atomic(() => {
      const view = this.view();
      this.initializeTank(view);
      this.ocean.execute({ type: "buy", item }, view);
    });
  }
  equipItem(item, equipped) {
    this.atomic(() => {
      const view = this.view();
      this.initializeTank(view);
      this.ocean.execute({ type: "equip", item, equipped }, view);
    });
  }
  setPreferences(input2) {
    return this.atomic(() => {
      const view = this.view();
      this.initializeTank(view);
      const value = validatePreferences(input2, view.collection.unlockedDecor, true);
      this.ocean.execute({ type: "stock", fish: value.aquarium.selected }, view);
      this.setConfig("preferences", JSON.stringify(value));
      return value;
    });
  }
  close() {
    this.db.close();
  }
};

// src/local-aquarium-preview.ts
import { randomUUID as randomUUID3 } from "node:crypto";
import { existsSync as existsSync2, readFileSync as readFileSync2, renameSync, rmSync as rmSync2, writeFileSync } from "node:fs";
import { join as join2 } from "node:path";
var formerDecor = new Set(SHOP_ITEMS.filter((item) => item.legacyChapterId).map((item) => item.id));
var formerSwimmers = new Set("c1-whale c1-clownfish c16-royalgramma c16-firegoby c16-banggai c16-mandarinfish c10-goby c10-hermitcrab c10-shrimp c2-ray c2-tang c17-neongoby c17-longnosehawk c17-yasha c17-lawnmowerblenny c11-butterflyfish c11-damselfish c11-cleanerwrasse c18-chromis c18-anthias c18-pajamacardinal c18-zebradart c3-turtle c3-sardines c3-seahorse c19-flameangel c19-coralbeauty c19-sixline c19-orchiddottyback c12-pufferfish c12-lionfish c12-moray c12-cuttlefish c4-dolphin c4-moonfish c4-jellyfish c20-orangefilefish c20-raccoonbutterfly c20-boxfish c20-pipefish c13-gardeneel c13-eagleray c5-humpback c5-manta c5-nautilus c14-barracuda c14-sunfish c14-sawfish c14-octopus c6-orca c6-lanternfish c6-squid c7-spermwhale c7-hammerhead c7-flyingfish c8-bluewhale c8-whaleshark c8-oarfish c9-beluga c9-coelacanth c9-tuna".split(" "));
var allDecor = CHAPTERS.flatMap((chapter2) => chapter2.rewards);
var decorIds = new Set(allDecor);
function checkSelection(aquarium) {
  if (aquarium.selected.some((id2) => !decorIds.has(id2))) throw new Error("unknown preview decor");
  return { ...aquarium, selected: [...new Set(aquarium.selected)] };
}
var LocalAquariumPreview = class {
  marker;
  settings;
  constructor(directory) {
    this.marker = join2(directory, "aquarium-preview.enabled");
    this.settings = join2(directory, "aquarium-preview.json");
  }
  read(defaults) {
    if (!existsSync2(this.marker)) return void 0;
    try {
      const raw = JSON.parse(readFileSync2(this.settings, "utf8"));
      if (raw?.catalogVersion === 2) return checkSelection(storedAquariumSchema.parse(raw.aquarium));
      const aquarium = storedAquariumSchema.parse(raw);
      const swimmers = aquarium.selected.filter((id2) => !formerDecor.has(id2));
      const oldFull = aquarium.selected.length === formerSwimmers.size + formerDecor.size && [...formerSwimmers, ...formerDecor].every((id2) => aquarium.selected.includes(id2));
      return checkSelection({ ...aquarium, selected: oldFull ? [...allDecor] : swimmers });
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.warn("[whale-trail] Invalid local aquarium preview settings; using the full collection.");
      }
      return { ...defaults, enabled: true, selected: [...allDecor] };
    }
  }
  save(value) {
    if (!existsSync2(this.marker)) throw new Error("local aquarium preview is disabled");
    const aquarium = checkSelection(preferencesSchema.shape.aquarium.parse(value));
    const temporary = this.settings + "." + randomUUID3() + ".tmp";
    try {
      writeFileSync(temporary, JSON.stringify({ catalogVersion: 2, aquarium }), { flag: "wx", mode: 384 });
      renameSync(temporary, this.settings);
    } finally {
      rmSync2(temporary, { force: true });
    }
  }
};

// src/remote.ts
import { z as z4 } from "zod";
import { createTypertRemoteInfo } from "@deepseek-ai/dsh-typert-protocol/remote-info";
var requestSchema = z4.discriminatedUnion("type", [
  z4.strictObject({ type: z4.literal("snapshot") }),
  z4.strictObject({ type: z4.literal("aquarium-status") }),
  z4.strictObject({ type: z4.literal("buy-item"), itemId: z4.string().min(1).max(128) }),
  z4.strictObject({ type: z4.literal("equip-item"), itemId: z4.string().min(1).max(128), equipped: z4.boolean() }),
  z4.strictObject({ type: z4.literal("set-aquarium"), aquarium: z4.unknown() }),
  z4.strictObject({ type: z4.literal("preferences"), preferences: z4.unknown() }),
  z4.strictObject({ type: z4.literal("preview-aquarium"), aquarium: z4.unknown() }),
  z4.strictObject({ type: z4.literal("backup") }),
  z4.strictObject({ type: z4.literal("inspect"), text: z4.string().max(50 * 1024 * 1024) }),
  z4.strictObject({ type: z4.literal("restore"), text: z4.string().max(50 * 1024 * 1024) })
]);
var input = { mode: "strict", typeSymbol: "dsh-whale-trail#Request", create: () => requestSchema, jsonSchema: z4.toJSONSchema(requestSchema) };
var TYPERT_REMOTE = createTypertRemoteInfo({ package: "dsh-whale-trail", methods: { "whaleTrail/request": { service: "whaleTrail", invocation: { kind: "direct" }, parameters: [{ name: "request", source: "json", codec: input, strictCodec: input }], result: { mode: "strict", typeSymbol: "dsh-whale-trail#Response", create: () => z4.json() } } } }, z4);

// src/history.ts
async function scanHistory(persistence, ingest, stopped) {
  let failures = 0;
  let rows;
  try {
    rows = await persistence.list();
  } catch {
    return { failures: 1 };
  }
  for (const row of rows) {
    if (stopped()) break;
    if (row.formatStatus === "migration-required") {
      failures++;
      continue;
    }
    let handle;
    try {
      handle = await persistence.open(row.header.id, "read");
      const { events } = await handle.read();
      if (!stopped()) ingest(row.header.id, events, { ...handle.header, inheritedEventCount: handle.inheritedEventCount });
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
var name = "whale-trail";
var inject = ["sessionPersistence", "typert", "typertGateway"];
var Config = z5.object({ dataRoot: z5.string().default(join3(homedir(), ".dsh-whale-trail")), profileId: z5.string().default("personal"), timezone: z5.string().default("Asia/Shanghai"), scanHistory: z5.boolean().default(true) });
var _request_dec, _a, _init;
var WhaleTrail = class extends (_a = TypertRemoteService, _request_dec = [Remote], _a) {
  constructor(ctx, config) {
    super(ctx, "whaleTrail", { namespace: "whaleTrail" });
    __runInitializers(_init, 5, this);
    __publicField(this, "engine");
    __publicField(this, "aquariumPreview");
    __publicField(this, "ready");
    __publicField(this, "stopped", false);
    __publicField(this, "historyErrors", 0);
    __publicField(this, "writeError");
    __publicField(this, "art", /* @__PURE__ */ new Map());
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(config.profileId)) throw new Error("whale-trail: invalid profileId");
    const profileDirectory = join3(resolve(config.dataRoot), "profiles", config.profileId);
    this.aquariumPreview = new LocalAquariumPreview(profileDirectory);
    this.engine = new Engine(join3(profileDirectory, "whale-trail.sqlite"), { profileId: config.profileId, timezone: config.timezone });
    ctx.on("session/event", ((session, event) => {
      if (this.stopped) return;
      try {
        this.engine.ingest(session.id, [event], { ...session.header, inheritedEventCount: session.inheritedEventCount });
      } catch (error) {
        this.writeError = error instanceof Error ? error : new Error(String(error));
        ctx.logger.warn("whale-trail: live ledger update failed; badge reads will report an error");
      }
    }));
    this.ready = (config.scanHistory ? this.scan(ctx) : Promise.resolve()).catch((error) => {
      this.writeError = error instanceof Error ? error : new Error(String(error));
      ctx.logger.warn("whale-trail: history initialization failed");
    });
    ctx.effect(() => async () => {
      this.stopped = true;
      try {
        await this.ready;
      } finally {
        this.engine.close();
      }
    }, "whale-trail: ledger lifetime");
  }
  async scan(ctx) {
    const result = await scanHistory(ctx.sessionPersistence, (id2, events, meta) => this.engine.ingest(id2, events, meta), () => this.stopped);
    this.historyErrors = result.failures;
  }
  async snapshot() {
    if (this.writeError) throw this.writeError;
    const view = this.engine.view();
    if (this.historyErrors) view.warnings.push("history");
    const art = {};
    for (const b of [...view.earned, ...view.unearned]) {
      if (b.asset === "hidden-placeholder.svg") continue;
      let image = this.art.get(b.id);
      if (!image) {
        const bytes = readFileSync3(new URL("../assets/web/" + b.id + ".webp", import.meta.url));
        image = "data:image/webp;base64," + bytes.toString("base64");
        this.art.set(b.id, image);
      }
      art[b.id] = image;
    }
    const preferences = this.engine.preferences(view);
    const previewAquarium = this.aquariumPreview.read(preferences.aquarium);
    return { ...view, profileId: this.engine.options.profileId, economy: this.engine.economy(view), art, preferences, ...previewAquarium ? { previewAquarium } : {} };
  }
  async request(request) {
    await this.ready;
    if (this.stopped) throw new Error("whale-trail: disposed");
    const r = requestSchema.parse(request);
    if (this.writeError && ["buy-item", "equip-item"].includes(r.type)) throw this.writeError;
    switch (r.type) {
      case "aquarium-status": {
        if (this.writeError) throw this.writeError;
        return this.engine.aquariumStatus();
      }
      case "set-aquarium": {
        if (this.writeError) throw this.writeError;
        const preferences = this.engine.setPreferences({ aquarium: r.aquarium });
        return { preferences, ...this.engine.aquariumStatus() };
      }
      case "buy-item":
        this.engine.buyItem(r.itemId);
        return { type: "view", data: await this.snapshot() };
      case "equip-item":
        this.engine.equipItem(r.itemId, r.equipped);
        return { type: "view", data: await this.snapshot() };
      case "snapshot":
        return { type: "view", data: await this.snapshot() };
      case "preferences": {
        this.engine.setPreferences(r.preferences);
        return { type: "view", data: await this.snapshot() };
      }
      case "preview-aquarium": {
        this.aquariumPreview.save(r.aquarium);
        return { type: "view", data: await this.snapshot() };
      }
      case "backup":
        return { type: "backup", text: this.engine.export() };
      case "inspect":
        return { type: "preview", preview: this.engine.inspect(r.text) };
      case "restore": {
        this.engine.inspect(r.text);
        const folder = join3(dirname2(this.engine.file), "backups");
        mkdirSync2(folder, { recursive: true, mode: 448 });
        const file = join3(folder, "before-merge-" + Date.now() + "-" + randomUUID4() + ".dshbadge");
        writeFileSync2(file + ".tmp", this.engine.export(), { mode: 384, flag: "wx" });
        renameSync2(file + ".tmp", file);
        this.engine.import(r.text);
        return { type: "view", data: await this.snapshot() };
      }
    }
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
  name
};
//# sourceMappingURL=index.js.map
