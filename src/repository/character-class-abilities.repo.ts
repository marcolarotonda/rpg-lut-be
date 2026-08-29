import type { Db } from '@/db/db.js';
import { characterClassAbilities } from '@/db/index.js';

export function createCharacterClassAbilities(db: Db) {
    return {
        insert: async (characterId: number, classAbilityId: number) => {
            await db
                .insert(characterClassAbilities)
                .values({ characterId, classAbilityId });
        },
    };
}

export type CharacterClassAbilitiesRepo = ReturnType<
    typeof createCharacterClassAbilities
>;
