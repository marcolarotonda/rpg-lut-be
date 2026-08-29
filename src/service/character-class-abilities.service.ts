import { ClassAbilityIncompatibleWithClass } from '@/errors/class-class-abilities.errors.js';
import type { CharacterClassAbilitiesRepo } from '@/repository/character-class-abilities.repo.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';
import type { ClassClassAbilityRepo } from '@/repository/class-class-abilities.repo.js';

export function createCharacterClassAbilitiesService(
    characterClassAbilitiesRepo: CharacterClassAbilitiesRepo,
    charactersRepo: CharactersRepo,
    classClassAbilityRepo: ClassClassAbilityRepo,
) {
    return {
        addClassAbilityToCharacter: async (
            userId: string,
            classAbilityId: number,
        ) => {
            const character = await charactersRepo.findActiveByUserId(userId);
            const classAbility =
                await classClassAbilityRepo.findByClassAndClassAbility(
                    character.class.id,
                    classAbilityId,
                );
            if (!classAbility) {
                throw new ClassAbilityIncompatibleWithClass(
                    character.class.id,
                    classAbilityId,
                );
            }
            await characterClassAbilitiesRepo.insert(
                character.id,
                classAbilityId,
            );
        },
        deleteClassAbilityFromCharacter: async (
            userId: string,
            classAbilityId: number,
        ) => {
            const character = await charactersRepo.findActiveByUserId(userId);
            await characterClassAbilitiesRepo.delete(
                character.id,
                classAbilityId,
            );
        },
    };
}

export type CharacterClassAbilitiesService = ReturnType<
    typeof createCharacterClassAbilitiesService
>;
