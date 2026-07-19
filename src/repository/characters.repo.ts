import type { Db } from '@/db/db.js';
import { type CharactersInsert, characters } from '@/db/schema/characters.js';

export function createCharactersRepo(db: Db) {
    return {
        createCharacter: async (input: CharactersInsert): Promise<void> => {
            await db.insert(characters).values(input);
        },
    };
}

export type CharactersRepo = ReturnType<typeof createCharactersRepo>;
