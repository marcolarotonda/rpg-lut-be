import type { Db } from '@/db/db.js';
import type { Character } from '@/db/index.js';
import { CharacteristicValueNotFoundError } from '@/errors/characteristic-values.errors.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';
import type { InitiativeItemRepo } from '@/repository/initiative-item.repo.js';
import type { DiceService } from '@/service/dice.service.js';
import type { InitiativeEventsService } from '@/service/initiative-events.service.js';
import {
    type InitiativeService,
    createInitiativeService,
} from '@/service/initiative.service.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let initiativeService: InitiativeService;
let db: Db;
let initiativeItemRepo: InitiativeItemRepo;
let charactersRepo: CharactersRepo;
let diceService: DiceService;
let initiativeEventsService: InitiativeEventsService;

const tx = { name: 'tx' } as unknown as Db;

function buildCharacter(
    name: string,
    characteristics: {
        name: string;
        modifier?: number;
        merit?: boolean;
        dices?: number;
    }[],
): Character {
    return {
        name,
        characteristicValues: characteristics.map((c) => ({
            modifier: c.modifier ?? 0,
            merit: c.merit ?? false,
            dices: c.dices ?? 1,
            characteristic: { name: c.name },
        })),
    } as unknown as Character;
}

beforeEach(() => {
    db = {
        transaction: vi.fn((cb: (tx: Db) => unknown) => cb(tx)),
    } as unknown as Db;
    initiativeItemRepo = {
        insert: vi.fn(),
        findAll: vi.fn().mockResolvedValue([]),
        truncate: vi.fn(),
        update: vi.fn(),
    } as unknown as InitiativeItemRepo;
    charactersRepo = {
        findAllActive: vi.fn(),
    } as unknown as CharactersRepo;
    diceService = {
        roll: vi.fn(),
    } as unknown as DiceService;
    initiativeEventsService = {
        emitChange: vi.fn(),
        onChange: vi.fn(),
    } as unknown as InitiativeEventsService;
    initiativeService = createInitiativeService(
        db,
        initiativeItemRepo,
        charactersRepo,
        diceService,
        initiativeEventsService,
    );
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('delete', () => {
    it('truncates the stored initiative', async () => {
        await initiativeService.delete();

        expect(initiativeItemRepo.truncate).toHaveBeenCalledOnce();
        expect(initiativeItemRepo.truncate).toHaveBeenCalledWith();
    });

    it('notifies subscribers that the initiative changed', async () => {
        await initiativeService.delete();

        expect(initiativeEventsService.emitChange).toHaveBeenCalledOnce();
    });
});

describe('retrieve', () => {
    it('returns the stored initiative items', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 8, order: 0 },
            { id: 2, combatant: 'Goblin', value: 5, order: 1 },
        ]);

        const result = await initiativeService.retrieve();

        expect(result).toEqual([
            { id: 1, combatant: 'Aragorn', value: 8, order: 0 },
            { id: 2, combatant: 'Goblin', value: 5, order: 1 },
        ]);
    });

    it('returns an empty array when nothing has been stored', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([]);

        const result = await initiativeService.retrieve();

        expect(result).toEqual([]);
    });

    it('does not notify subscribers, since nothing changed', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([]);

        await initiativeService.retrieve();

        expect(initiativeEventsService.emitChange).not.toHaveBeenCalled();
    });
});

describe('calculate', () => {
    it('throws CharacteristicValueNotFoundError when a character has no Coraggio value', async () => {
        vi.mocked(charactersRepo.findAllActive).mockResolvedValue([
            buildCharacter('Aragorn', [{ name: 'Forza' }]),
        ]);

        await expect(initiativeService.calculate()).rejects.toThrow(
            CharacteristicValueNotFoundError,
        );
    });

    it('rolls initiative using each character Coraggio value', async () => {
        vi.mocked(charactersRepo.findAllActive).mockResolvedValue([
            buildCharacter('Aragorn', [{ name: 'Coraggio', modifier: 2 }]),
        ]);
        vi.mocked(diceService.roll).mockReturnValue(7);
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 7, order: 0 },
        ]);

        const result = await initiativeService.calculate();

        expect(result).toEqual([
            { id: 1, combatant: 'Aragorn', value: 7, order: 0 },
        ]);
        expect(diceService.roll).toHaveBeenCalledWith(
            expect.objectContaining({ characteristic: { name: 'Coraggio' } }),
        );
    });

    it('sorts combatants by value descending and assigns order accordingly', async () => {
        vi.mocked(charactersRepo.findAllActive).mockResolvedValue([
            buildCharacter('Slow', [{ name: 'Coraggio' }]),
            buildCharacter('Fast', [{ name: 'Coraggio' }]),
        ]);
        vi.mocked(diceService.roll)
            .mockReturnValueOnce(3)
            .mockReturnValueOnce(9);
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 2, combatant: 'Fast', value: 9, order: 0 },
            { id: 1, combatant: 'Slow', value: 3, order: 1 },
        ]);

        const result = await initiativeService.calculate();

        expect(result).toEqual([
            { id: 2, combatant: 'Fast', value: 9, order: 0 },
            { id: 1, combatant: 'Slow', value: 3, order: 1 },
        ]);
    });

    it('truncates, inserts and re-reads the stored items within the same transaction', async () => {
        vi.mocked(charactersRepo.findAllActive).mockResolvedValue([
            buildCharacter('Aragorn', [{ name: 'Coraggio' }]),
        ]);
        vi.mocked(diceService.roll).mockReturnValue(7);
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 7, order: 0 },
        ]);

        const result = await initiativeService.calculate();

        expect(initiativeItemRepo.truncate).toHaveBeenCalledWith(tx);
        expect(initiativeItemRepo.insert).toHaveBeenCalledWith(
            [{ combatant: 'Aragorn', value: 7, order: 0 }],
            tx,
        );
        expect(initiativeItemRepo.findAll).toHaveBeenCalledWith(tx);
        expect(result).toEqual([
            { id: 1, combatant: 'Aragorn', value: 7, order: 0 },
        ]);
    });

    it('notifies subscribers that the initiative changed', async () => {
        vi.mocked(charactersRepo.findAllActive).mockResolvedValue([
            buildCharacter('Aragorn', [{ name: 'Coraggio' }]),
        ]);
        vi.mocked(diceService.roll).mockReturnValue(7);
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 7, order: 0 },
        ]);

        await initiativeService.calculate();

        expect(initiativeEventsService.emitChange).toHaveBeenCalledOnce();
    });
});

describe('update', () => {
    it('updates name directly without starting a transaction', async () => {
        await initiativeService.update(1, { name: 'Renamed' });

        expect(initiativeItemRepo.update).toHaveBeenCalledWith(1, {
            name: 'Renamed',
        });
        expect(db.transaction).not.toHaveBeenCalled();
    });

    it('notifies subscribers that the initiative changed', async () => {
        await initiativeService.update(1, { name: 'Renamed' });

        expect(initiativeEventsService.emitChange).toHaveBeenCalledOnce();
    });

    it('renumbers every item when moving one to a new position', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 10, order: 0 },
            { id: 2, combatant: 'Legolas', value: 8, order: 1 },
            { id: 3, combatant: 'Gimli', value: 5, order: 2 },
        ]);

        await initiativeService.update(3, { order: 0 });

        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            3,
            { order: 0 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            1,
            { order: 1 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            2,
            { order: 2 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledTimes(3);
    });

    it('does not touch items whose position is unchanged', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 10, order: 0 },
            { id: 2, combatant: 'Legolas', value: 8, order: 1 },
        ]);

        await initiativeService.update(2, { order: 1 });

        expect(initiativeItemRepo.update).not.toHaveBeenCalled();
    });

    it('clamps an out-of-range target order to the last valid position', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 10, order: 0 },
            { id: 2, combatant: 'Legolas', value: 8, order: 1 },
        ]);

        await initiativeService.update(1, { order: 99 });

        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            1,
            { order: 1 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            2,
            { order: 0 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledTimes(2);
    });

    it('does nothing when the item to move is not found', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 10, order: 0 },
        ]);

        await initiativeService.update(999, { order: 0 });

        expect(initiativeItemRepo.update).not.toHaveBeenCalled();
    });

    it('also renames the target item while moving it to a new position', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 10, order: 0 },
            { id: 2, combatant: 'Legolas', value: 8, order: 1 },
        ]);

        await initiativeService.update(2, { order: 0, name: 'Renamed' });

        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            2,
            { name: 'Renamed', order: 0 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            1,
            { order: 1 },
            tx,
        );
    });

    it('resorts every item by value when the updated value changes its rank', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 10, order: 0 },
            { id: 2, combatant: 'Legolas', value: 8, order: 1 },
            { id: 3, combatant: 'Gimli', value: 5, order: 2 },
        ]);

        await initiativeService.update(3, { value: 20 });

        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            3,
            { value: 20, order: 0 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            1,
            { order: 1 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            2,
            { order: 2 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledTimes(3);
    });

    it('always persists the new value on the target item even when its rank is unchanged', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 10, order: 0 },
            { id: 2, combatant: 'Legolas', value: 8, order: 1 },
        ]);

        await initiativeService.update(1, { value: 11 });

        expect(initiativeItemRepo.update).toHaveBeenCalledWith(
            1,
            { value: 11 },
            tx,
        );
        expect(initiativeItemRepo.update).toHaveBeenCalledTimes(1);
    });

    it('does nothing when the item to update the value of is not found', async () => {
        vi.mocked(initiativeItemRepo.findAll).mockResolvedValue([
            { id: 1, combatant: 'Aragorn', value: 10, order: 0 },
        ]);

        await initiativeService.update(999, { value: 1 });

        expect(initiativeItemRepo.update).not.toHaveBeenCalled();
    });
});

describe('calculateFromRequest', () => {
    it('generates a single entry when quantity is omitted', async () => {
        vi.mocked(diceService.roll).mockReturnValue(5);
        vi.mocked(initiativeItemRepo.findAll)
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([
                { id: 1, combatant: 'Goblin', value: 5, order: 0 },
            ]);

        const result = await initiativeService.calculateFromRequest({
            name: 'Goblin',
        });

        expect(result).toEqual([
            { id: 1, combatant: 'Goblin', value: 5, order: 0 },
        ]);
    });

    it('generates quantity entries for the request item', async () => {
        vi.mocked(diceService.roll).mockReturnValue(4);
        vi.mocked(initiativeItemRepo.findAll)
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([
                { id: 1, combatant: 'Goblin', value: 4, order: 0 },
                { id: 2, combatant: 'Goblin', value: 4, order: 1 },
                { id: 3, combatant: 'Goblin', value: 4, order: 2 },
            ]);

        const result = await initiativeService.calculateFromRequest({
            name: 'Goblin',
            quantity: 3,
        });

        expect(result).toEqual([
            { id: 1, combatant: 'Goblin', value: 4, order: 0 },
            { id: 2, combatant: 'Goblin', value: 4, order: 1 },
            { id: 3, combatant: 'Goblin', value: 4, order: 2 },
        ]);
        expect(diceService.roll).toHaveBeenCalledTimes(3);
    });

    it('merges newly rolled entries with the previously stored initiative', async () => {
        vi.mocked(initiativeItemRepo.findAll)
            .mockResolvedValueOnce([
                { id: 1, combatant: 'Aragorn', value: 8, order: 0 },
            ])
            .mockResolvedValueOnce([
                { id: 1, combatant: 'Aragorn', value: 8, order: 0 },
                { id: 2, combatant: 'Goblin', value: 5, order: 1 },
            ]);
        vi.mocked(diceService.roll).mockReturnValue(5);

        const result = await initiativeService.calculateFromRequest({
            name: 'Goblin',
        });

        expect(result).toEqual([
            { id: 1, combatant: 'Aragorn', value: 8, order: 0 },
            { id: 2, combatant: 'Goblin', value: 5, order: 1 },
        ]);
    });

    it('passes the request item options through to diceService.roll', async () => {
        vi.mocked(diceService.roll).mockReturnValue(6);

        await initiativeService.calculateFromRequest({
            name: 'Goblin',
            modifier: 2,
            merit: true,
            dices: 2,
        });

        expect(diceService.roll).toHaveBeenCalledWith(
            expect.objectContaining({ modifier: 2, merit: true, dices: 2 }),
        );
    });

    it('reads, truncates, inserts and re-reads within the same transaction', async () => {
        vi.mocked(diceService.roll).mockReturnValue(5);
        vi.mocked(initiativeItemRepo.findAll)
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([
                { id: 1, combatant: 'Goblin', value: 5, order: 0 },
            ]);

        const result = await initiativeService.calculateFromRequest({
            name: 'Goblin',
        });

        expect(initiativeItemRepo.findAll).toHaveBeenCalledWith(tx);
        expect(initiativeItemRepo.truncate).toHaveBeenCalledWith(tx);
        expect(initiativeItemRepo.insert).toHaveBeenCalledWith(
            [{ combatant: 'Goblin', value: 5, order: 0 }],
            tx,
        );
        expect(initiativeItemRepo.findAll).toHaveBeenCalledTimes(2);
        expect(result).toEqual([
            { id: 1, combatant: 'Goblin', value: 5, order: 0 },
        ]);
    });

    it('notifies subscribers that the initiative changed', async () => {
        vi.mocked(diceService.roll).mockReturnValue(5);
        vi.mocked(initiativeItemRepo.findAll)
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([
                { id: 1, combatant: 'Goblin', value: 5, order: 0 },
            ]);

        await initiativeService.calculateFromRequest({ name: 'Goblin' });

        expect(initiativeEventsService.emitChange).toHaveBeenCalledOnce();
    });
});
