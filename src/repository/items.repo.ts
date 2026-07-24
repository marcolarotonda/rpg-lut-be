import type { Db } from '@/db/db.js';
import { type ItemsInsert, items } from '@/db/schema/items.js';
import { ItemsInsertError } from '@/errors/items.errors.js';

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
    };
}

export type ItemsRepo = ReturnType<typeof createItemsRepo>;
