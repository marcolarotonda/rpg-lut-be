import type { ItemUpdate, ItemsInsert } from '@/db/schema/items.js';
import { UnauthorizedItemsInsertError } from '@/errors/items.errors.js';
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
        update: async (item: ItemUpdate): Promise<void> => {
            await itemsRepo.update(item);
        },
    };
}

export type ItemsService = ReturnType<typeof createItemsService>;
