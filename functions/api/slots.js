import { json, openSlots } from './_lib.js';
export const onRequestGet = async ({ env }) => json(await openSlots(env));
