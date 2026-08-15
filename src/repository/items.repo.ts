import type { Db } from '@/db/db.js';
import { type ItemUpdate, type ItemsInsert, items } from '@/db/schema/items.js';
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
        update: async (item: ItemUpdate): Promise<void> => {
            await db.update(items).set(item).where(eq(items.id, item.id));
        },
    };
}

export type ItemsRepo = ReturnType<typeof createItemsRepo>;
