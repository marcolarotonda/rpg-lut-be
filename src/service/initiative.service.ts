import type { CharacteristicValues } from '@/db/index.js';
import { CharacteristicValueNotFoundError } from '@/errors/characteristic-values.errors.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';

import type { DiceService, RollOptions } from './dice.service.js';

type InitiativeItem = {
    combatant: string;
    value: number;
};

type InitiativeRequest = {
    name: string;
    quantity?: number;
    modifier?: number;
    merit?: boolean;
    dices?: number;
}[];

export function createInitiativeService(
    charactersRepo: CharactersRepo,
    diceService: DiceService,
) {
    return {
        calculate: async (): Promise<InitiativeItem[]> => {
            const characters = await charactersRepo.findAllActive();
            return characters.map((ch) => ({
                combatant: ch.name,
                value: getValue(ch.characteristicValues, diceService.roll),
            }));
        },
        calculateFromRequest: (
            initiativeRequest: InitiativeRequest,
        ): InitiativeItem[] => {
            return initiativeRequest.flatMap((ir) =>
                Array.from({ length: ir.quantity ?? 1 }, () => ({
                    combatant: ir.name,
                    value: diceService.roll(ir),
                })),
            );
        },
    };
}

function getValue(
    characteristicValues: CharacteristicValues[],
    roll: (options?: RollOptions) => number,
) {
    const courage = characteristicValues.find(
        (cv) => cv.characteristic.name === 'Coraggio',
    );
    if (!courage) {
        throw new CharacteristicValueNotFoundError('Coraggio', 1);
    }
    return roll(courage);
}

export type InitiativeService = ReturnType<typeof createInitiativeService>;
