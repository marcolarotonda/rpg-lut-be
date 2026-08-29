import type { Db } from '@/db/db.js';
import { characterClassAbilities } from '@/db/index.js';
import { and, eq } from 'drizzle-orm';

export function createCharacterClassAbilities(db: Db) {
    return {
        insert: async (characterId: number, classAbilityId: number) => {
            await db
                .insert(characterClassAbilities)
                .values({ characterId, classAbilityId });
        },
        delete: async (characterId: number, classAbilityId: number) => {
            await db
                .delete(characterClassAbilities)
                .where(
                    and(
                        eq(characterClassAbilities.characterId, characterId),
                        eq(
                            characterClassAbilities.classAbilityId,
                            classAbilityId,
                        ),
                    ),
                );
        },
    };
}

export type CharacterClassAbilitiesRepo = ReturnType<
    typeof createCharacterClassAbilities
>;
