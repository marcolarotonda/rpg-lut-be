import type { Db } from '@/db/db.js';
import type { CharacteristicValues } from '@/db/index.js';
import { CharacteristicValueNotFoundError } from '@/errors/characteristic-values.errors.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';
import type { InitiativeItemRepo } from '@/repository/initiative-item.repo.js';

import type { DiceService, RollOptions } from './dice.service.js';
import type { InitiativeEventsService } from './initiative-events.service.js';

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
    initiativeEventsService: InitiativeEventsService,
) {
    async function loadSortedByOrder(tx: Db, initiativeItemId: number) {
        const items = (await initiativeItemRepo.findAll(tx)).sort(
            (a, b) => a.order - b.order,
        );
        const currentIndex = items.findIndex(
            (item) => item.id === initiativeItemId,
        );
        return { items, currentIndex };
    }

    async function persistReorder(
        tx: Db,
        reordered: InitiativeItem[],
        targetId: number,
        itemUpdate: InitiativeItemUpdate,
    ) {
        const targetFields: InitiativeItemUpdate = {
            ...(itemUpdate.name !== undefined ? { name: itemUpdate.name } : {}),
            ...(itemUpdate.value !== undefined
                ? { value: itemUpdate.value }
                : {}),
        };

        await Promise.all(
            reordered.map((item, order) => {
                const isTarget = item.id === targetId;
                const fields = isTarget ? targetFields : {};
                const orderChanged = item.order !== order;
                if (!orderChanged && Object.keys(fields).length === 0) {
                    return Promise.resolve();
                }
                return initiativeItemRepo.update(
                    item.id,
                    {
                        ...fields,
                        ...(orderChanged ? { order } : {}),
                    },
                    tx,
                );
            }),
        );
    }

    return {
        update: async (
            initiativeItemId: number,
            itemUpdate: InitiativeItemUpdate,
        ): Promise<void> => {
            if (itemUpdate.order !== undefined) {
                const targetOrder = itemUpdate.order;

                await db.transaction(async (tx) => {
                    const { items, currentIndex } = await loadSortedByOrder(
                        tx,
                        initiativeItemId,
                    );
                    if (currentIndex === -1) {
                        return;
                    }

                    const [moved] = items.splice(currentIndex, 1);
                    const clampedTarget = Math.min(
                        Math.max(targetOrder, 0),
                        items.length,
                    );
                    items.splice(clampedTarget, 0, moved!);

                    await persistReorder(
                        tx,
                        items,
                        initiativeItemId,
                        itemUpdate,
                    );
                });
                initiativeEventsService.emitChange();
                return;
            }

            if (itemUpdate.value !== undefined) {
                const newValue = itemUpdate.value;

                await db.transaction(async (tx) => {
                    const { items, currentIndex } = await loadSortedByOrder(
                        tx,
                        initiativeItemId,
                    );
                    if (currentIndex === -1) {
                        return;
                    }

                    items[currentIndex] = {
                        ...items[currentIndex]!,
                        value: newValue,
                    };
                    const resorted = [...items].sort(
                        (a, b) => b.value - a.value,
                    );

                    await persistReorder(
                        tx,
                        resorted,
                        initiativeItemId,
                        itemUpdate,
                    );
                });
                initiativeEventsService.emitChange();
                return;
            }

            await initiativeItemRepo.update(initiativeItemId, itemUpdate);
            initiativeEventsService.emitChange();
        },
        delete: async (): Promise<void> => {
            await initiativeItemRepo.truncate();
            initiativeEventsService.emitChange();
        },
        retrieve: async (): Promise<InitiativeItem[]> => {
            return await initiativeItemRepo.findAll();
        },
        calculate: async (): Promise<InitiativeItem[]> => {
            const result = await db.transaction(async (tx) => {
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
            initiativeEventsService.emitChange();
            return result;
        },
        calculateFromRequest: async (
            initiativeRequest: InitiativeRequest,
        ): Promise<InitiativeItem[]> => {
            const result = await db.transaction(async (tx) => {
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
            initiativeEventsService.emitChange();
            return result;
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
