import type { Item, ItemUpdate, ItemsInsert } from '@/db/schema/items.js';
import { UnauthorizedOperationError } from '@/errors/app.errors.js';
import {
    EmptyItemUpdateError,
    ItemNotFoundError,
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
            await checkUser(
                charactersRepo,
                item.characterId,
                userId,
                'ItemInsert',
            );
            return await itemsRepo.insert(item);
        },
        update: async (
            id: number,
            item: ItemUpdate,
            userId: string,
        ): Promise<void> => {
            if (Object.keys(item).length === 0) {
                throw new EmptyItemUpdateError();
            }
            const found = await checkItem(itemsRepo, id);
            await checkUser(
                charactersRepo,
                found.characterId,
                userId,
                'ItemUpdate',
            );
            await itemsRepo.update(id, item);
        },
        delete: async (id: number, userId: string): Promise<void> => {
            const found = await checkItem(itemsRepo, id);
            await checkUser(
                charactersRepo,
                found.characterId,
                userId,
                'ItemDelete',
            );
            await itemsRepo.deleteById(id);
        },
    };
}

async function checkItem(repo: ItemsRepo, itemId: number): Promise<Item> {
    const found = await repo.findById(itemId);
    if (!found) {
        throw new ItemNotFoundError(itemId);
    }
    return found;
}

async function checkUser(
    repo: CharactersRepo,
    characterId: number,
    userId: string,
    operation: string,
) {
    const match = await repo.checkByCharacterIdAndUserId(characterId, userId);
    if (!match) {
        throw new UnauthorizedOperationError(operation, userId);
    }
}

export type ItemsService = ReturnType<typeof createItemsService>;
