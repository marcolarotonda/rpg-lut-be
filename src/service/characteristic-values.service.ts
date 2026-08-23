import type { CharacteristicValuesRepo } from '@/repository/characteristic-values.repo.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';

export function createCharacteristicValuesService(
    charactersRepo: CharactersRepo,
    characteristicValuesRepo: CharacteristicValuesRepo,
) {
    return {
        updateValue: async (
            userId: string,
            characteristicId: number,
            body: CharacteristicValueUpdateBody,
        ): Promise<void> => {
            const character = await charactersRepo.findActiveByUserId(userId);
            const key = {
                characterId: character.id,
                characteristicId: characteristicId,
            };
            await characteristicValuesRepo.update(key, body);
        },
    };
}

export type CharacteristicValueUpdateKey = {
    characterId: number;
    characteristicId: number;
};
export type CharacteristicValueUpdateBody = {
    modifier?: number;
    dices?: number;
    merit?: boolean;
};

export type CharacteristicValuesService = ReturnType<
    typeof createCharacteristicValuesService
>;
