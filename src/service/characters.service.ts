import type { CharactersInsert } from '@/db/schema/characters.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';

import type { createClassesService } from './classes.service.js';

export function createCharacterService(charactersRepo: CharactersRepo) {
    return {
        createCharacter: async (input: CharactersInsert): Promise<void> => {
            await charactersRepo.createCharacter(input);
        },
    };
}

export type CharactersService = ReturnType<typeof createClassesService>;
