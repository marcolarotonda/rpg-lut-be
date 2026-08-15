import type { ItemUpdate, ItemsInsert } from '@/db/schema/items.js';
import {
    EmptyItemUpdateError,
    ItemNotFoundError,
    UnauthorizedItemsInsertError,
} from '@/errors/items.errors.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';
import type { ItemsRepo } from '@/repository/items.repo.js';

export function createItemsService(
    itemsRepo: ItemsRepo,
    charactersRepo: CharactersRepo,
) {
    return {
        insert: async (
            item: ItemsInsert,
            userId: string,
        ): Promise<{ itemId: number }> => {
            const match = await charactersRepo.checkByCharacterIdAndUserId(
                item.characterId,
                userId,
            );
            if (!match) {
                throw new UnauthorizedItemsInsertError(item, userId);
            }
            return await itemsRepo.insert(item);
        },
        update: async (id: number, item: ItemUpdate): Promise<void> => {
            if (Object.keys(item).length === 0) {
                throw new EmptyItemUpdateError();
            }
            const found = await itemsRepo.findById(id);
            if (!found) {
                throw new ItemNotFoundError(id);
            }
            await itemsRepo.update(id, item);
        },
        delete: async (id: number): Promise<void> => {
            await itemsRepo.deleteById(id);
        },
    };
}

export type ItemsService = ReturnType<typeof createItemsService>;
