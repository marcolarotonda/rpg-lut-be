import type { Db } from '@/db/db.js';
import {
    type Item,
    type ItemUpdate,
    type ItemsInsert,
    items,
} from '@/db/schema/items.js';
import { ItemsInsertError } from '@/errors/items.errors.js';
import { eq } from 'drizzle-orm';

export function createItemsRepo(db: Db) {
    return {
        insert: async (item: ItemsInsert): Promise<{ itemId: number }> => {
            const [id] = await db
                .insert(items)
                .values(item)
                .returning({ itemId: items.id });
            if (!id) {
                throw new ItemsInsertError(item);
            }
            return id;
        },
        update: async (id: number, item: ItemUpdate): Promise<void> => {
            await db.update(items).set(item).where(eq(items.id, id));
        },
        findById: async (id: number): Promise<Item | undefined> => {
            return await db.query.items.findFirst({ where: eq(items.id, id) });
        },
        deleteById: async (id: number): Promise<void> => {
            await db.delete(items).where(eq(items.id, id));
        },
    };
}

export type ItemsRepo = ReturnType<typeof createItemsRepo>;
