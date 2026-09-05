import type { Db } from '@/db/db.js';
import type { CharacteristicValues } from '@/db/index.js';
import { CharacteristicValueNotFoundError } from '@/errors/characteristic-values.errors.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';
import type { InitiativeItemRepo } from '@/repository/initiative-item.repo.js';

import type { DiceService, RollOptions } from './dice.service.js';

type InitiativeItemUnordered = {
    combatant: string;
    value: number;
};
type InitiativeItem = {
    id: number;
    order: number;
} & InitiativeItemUnordered;

type InitiativeRequest = {
    name: string;
    quantity?: number;
    modifier?: number;
    merit?: boolean;
    dices?: number;
};

export type InitiativeItemUpdate = {
    name?: string;
    value?: number;
    order?: number;
};

export function createInitiativeService(
    db: Db,
    initiativeItemRepo: InitiativeItemRepo,
    charactersRepo: CharactersRepo,
    diceService: DiceService,
) {
    return {
        update: async (
            initiativeItemId: number,
            itemUpdate: InitiativeItemUpdate,
        ): Promise<void> => {
            await initiativeItemRepo.update(initiativeItemId, itemUpdate);
        },
        delete: async (): Promise<void> => {
            return await initiativeItemRepo.truncate();
        },
        retrieve: async (): Promise<InitiativeItem[]> => {
            return await initiativeItemRepo.findAll();
        },
        calculate: async (): Promise<InitiativeItem[]> => {
            return await db.transaction(async (tx) => {
                await initiativeItemRepo.truncate(tx);

                const characters = await charactersRepo.findAllActive();
                const items = characters.map((ch) => ({
                    combatant: ch.name,
                    value: getValue(ch.characteristicValues, diceService.roll),
                }));

                const sorted = sort(items);

                await initiativeItemRepo.insert(sorted, tx);

                return await initiativeItemRepo.findAll(tx);
            });
        },
        calculateFromRequest: async (
            initiativeRequest: InitiativeRequest,
        ): Promise<InitiativeItem[]> => {
            return await db.transaction(async (tx) => {
                const found = await initiativeItemRepo.findAll(tx).then((all) =>
                    all.map((item) => ({
                        combatant: item.combatant,
                        value: item.value,
                    })),
                );

                await initiativeItemRepo.truncate(tx);

                const items = Array.from(
                    { length: initiativeRequest.quantity ?? 1 },
                    () => ({
                        combatant: initiativeRequest.name,
                        value: diceService.roll(initiativeRequest),
                    }),
                );
                const sorted = sort(found.concat(items));

                await initiativeItemRepo.insert(sorted, tx);

                return await initiativeItemRepo.findAll(tx);
            });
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

function sort(items: InitiativeItemUnordered[]) {
    return items
        .sort((x, y) => y.value - x.value)
        .map((item, index) => ({ ...item, order: index }));
}

export type InitiativeService = ReturnType<typeof createInitiativeService>;
