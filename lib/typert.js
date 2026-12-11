// src/remote.ts
import { z } from "zod";
import { createTypertRemoteInfo } from "@deepseek-ai/dsh-typert-protocol/remote-info";
var requestSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("snapshot") }),
  z.strictObject({ type: z.literal("aquarium-status") }),
  z.strictObject({ type: z.literal("buy-item"), itemId: z.string().min(1).max(128) }),
  z.strictObject({ type: z.literal("equip-item"), itemId: z.string().min(1).max(128), equipped: z.boolean() }),
  z.strictObject({ type: z.literal("set-aquarium"), aquarium: z.unknown() }),
  z.strictObject({ type: z.literal("preferences"), preferences: z.unknown() }),
  z.strictObject({ type: z.literal("preview-aquarium"), aquarium: z.unknown() }),
  z.strictObject({ type: z.literal("backup") }),
  z.strictObject({ type: z.literal("inspect"), text: z.string().max(50 * 1024 * 1024) }),
  z.strictObject({ type: z.literal("restore"), text: z.string().max(50 * 1024 * 1024) })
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
