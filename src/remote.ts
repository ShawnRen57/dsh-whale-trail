import {coats,collars,toys,motions} from './daily.ts';
/** Explicit, strict Typert wire schemas for this external plugin. No private transport. */
import {z} from 'zod';
import {createTypertRemoteInfo} from '@deepseek-ai/dsh-typert-protocol/remote-info';
import {outfits,partnerActions} from './partner.ts';
const time=z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const partnerOptions=z.strictObject({
 coat:z.enum(coats),collar:z.enum(collars),toy:z.enum(toys),port:z.boolean(),rare:z.boolean().optional(),motion:z.enum(motions).optional(),
 size:z.union([z.literal(1),z.literal(2),z.literal(3)]),locked:z.boolean(),passthrough:z.boolean(),topmost:z.boolean(),
 english:z.boolean(),reduced:z.boolean(),outfit:z.enum(outfits),seasonal:z.boolean(),
 sky:z.enum(['auto','off','clear','overcast','rain','snow','aurora','meteor','plankton','bloom','whales']),
 lighting:z.enum(['auto','dawn','day','dusk','night']),
 offwork:z.boolean(),agent:z.boolean(),quiet:z.boolean(),quietStart:time,quietEnd:time,
 offworkAt:z.array(z.number().int().nonnegative()).max(32)
});
export const requestSchema=z.discriminatedUnion('type',[
 z.strictObject({type:z.literal('snapshot')}),
 z.strictObject({type:z.literal('review-year'),profile:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),year:z.number().int().min(1970).max(9999)}),
 z.strictObject({type:z.literal('year-letter'),profile:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),year:z.number().int().min(1970).max(9999),english:z.boolean(),ticket:z.string().uuid().optional()}),
 z.strictObject({type:z.literal('year-spend'),profile:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),year:z.number().int().min(1970).max(9999)}),
 z.strictObject({type:z.literal('sprite'),digest:z.string().regex(/^[a-f0-9]{64}$/)}),
 z.strictObject({type:z.literal('partner'),profile:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),action:z.enum(partnerActions),
    options:partnerOptions.optional(),focusMinutes:z.number().int().min(0).max(180).optional()}),
 z.strictObject({type:z.literal('badge-art'),ids:z.array(z.string().min(1).max(128)).max(96)}),
 z.strictObject({type:z.literal('aquarium-status')}),
 z.strictObject({type:z.literal('buy-item'),itemId:z.string().min(1).max(128),equipped:z.boolean().optional()}),
 z.strictObject({type:z.literal('equip-item'),itemId:z.string().min(1).max(128),equipped:z.boolean()}),
 z.strictObject({type:z.literal('set-aquarium'),aquarium:z.unknown(),equipped:z.array(z.string().min(1).max(128)).max(128).optional()}),
 z.strictObject({type:z.literal('preferences'),preferences:z.unknown()}),
 z.strictObject({type:z.literal('preview-aquarium'),aquarium:z.unknown()}),
 z.strictObject({type:z.literal('backup')}),
 z.strictObject({type:z.literal('sync-journal'),profile:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
   observations:z.record(z.string().regex(/^[a-z0-9:-]{1,80}$/),z.number().int().positive().nullable())}),
 z.strictObject({type:z.literal('list-backups'),profile:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/)}),
 z.strictObject({type:z.literal('inspect-local'),profile:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),id:z.string().uuid()}),
 z.strictObject({type:z.literal('restore-local'),profile:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),id:z.string().uuid(),stamp:z.string().regex(/^[0-9a-f]{64}$/)}),
 z.strictObject({type:z.literal('inspect'),text:z.string().max(50*1024*1024)}),
 z.strictObject({type:z.literal('restore'),stamp:z.string().regex(/^[0-9a-f]{64}$/).optional(),text:z.string().max(50*1024*1024)}),
]);
export type Request=z.infer<typeof requestSchema>;
const input={mode:'strict' as const,typeSymbol:'dsh-whale-trail#Request',create:()=>requestSchema,jsonSchema:z.toJSONSchema(requestSchema)};
export const TYPERT_REMOTE=createTypertRemoteInfo({package:'dsh-whale-trail',methods:{'whaleTrail/request':{service:'whaleTrail',invocation:{kind:'direct'},parameters:[{name:'request',source:'json',codec:input,strictCodec:input}],result:{mode:'strict',typeSymbol:'dsh-whale-trail#Response',create:()=>z.json()}}}},z);
export default TYPERT_REMOTE;
