import type { Db } from '@/db/db.js';
import {
    type InitiativeItemInsert,
    initiativeItem,
} from '@/db/schema/initiative-item.js';
import type { InitiativeItemUpdate } from '@/service/initiative.service.js';
import { eq } from 'drizzle-orm';

export function createInitiativeItemRepo(db: Db) {
    return {
        insert: async (items: InitiativeItemInsert[], tx: Db = db) => {
            if (items.length === 0) {
                return;
            }
            await tx.insert(initiativeItem).values(items);
        },
        findAll: async (tx: Db = db) => {
            return await tx.query.initiativeItem.findMany();
        },
        truncate: async (tx: Db = db) => {
            await tx.execute('truncate table initiative');
        },
        update: async (
            initiativeItemId: number,
            itemUpdate: InitiativeItemUpdate,
            tx: Db = db,
        ) => {
            const { name, value, order } = itemUpdate;
            await tx
                .update(initiativeItem)
                .set({
                    ...(name !== undefined ? { combatant: name } : {}),
                    ...(value !== undefined ? { value } : {}),
                    ...(order !== undefined ? { order } : {}),
                })
                .where(eq(initiativeItem.id, initiativeItemId));
        },
    };
}

export type InitiativeItemRepo = ReturnType<typeof createInitiativeItemRepo>;
