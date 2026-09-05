import type { Db } from '@/db/db.js';
import {
    type InitiativeItemInsert,
    initiativeItem,
} from '@/db/schema/initiative-item.js';

export function createInitiativeItemRepo(db: Db) {
    return {
        insert: async (items: InitiativeItemInsert[], tx: Db = db) => {
            await tx.insert(initiativeItem).values(items);
        },
        findAll: async (tx: Db = db) => {
            return await tx.query.initiativeItem.findMany();
        },
        truncate: async (tx: Db = db) => {
            await tx.execute('truncate table initiative_item');
        },
    };
}

export type InitiativeItemRepo = ReturnType<typeof createInitiativeItemRepo>;
