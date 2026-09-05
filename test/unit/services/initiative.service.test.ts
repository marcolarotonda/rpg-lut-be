import type { Character } from '@/db/index.js';
import { CharacteristicValueNotFoundError } from '@/errors/characteristic-values.errors.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';
import type { DiceService } from '@/service/dice.service.js';
import {
    type InitiativeService,
    createInitiativeService,
} from '@/service/initiative.service.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let initiativeService: InitiativeService;
let charactersRepo: CharactersRepo;
let diceService: DiceService;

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
    charactersRepo = {
        findAllActive: vi.fn(),
    } as unknown as CharactersRepo;
    diceService = {
        roll: vi.fn(),
    } as unknown as DiceService;
    initiativeService = createInitiativeService(charactersRepo, diceService);
});

afterEach(() => {
    vi.restoreAllMocks();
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

        const result = await initiativeService.calculate();

        expect(result).toEqual([{ combatant: 'Aragorn', value: 7 }]);
        expect(diceService.roll).toHaveBeenCalledWith(
            expect.objectContaining({ characteristic: { name: 'Coraggio' } }),
        );
    });

    it('returns an entry for each active character', async () => {
        vi.mocked(charactersRepo.findAllActive).mockResolvedValue([
            buildCharacter('Slow', [{ name: 'Coraggio' }]),
            buildCharacter('Fast', [{ name: 'Coraggio' }]),
        ]);
        vi.mocked(diceService.roll)
            .mockReturnValueOnce(3)
            .mockReturnValueOnce(9);

        const result = await initiativeService.calculate();

        expect(result).toEqual(
            expect.arrayContaining([
                { combatant: 'Slow', value: 3 },
                { combatant: 'Fast', value: 9 },
            ]),
        );
    });
});

describe('calculateFromRequest', () => {
    it('generates a single entry when quantity is omitted', () => {
        vi.mocked(diceService.roll).mockReturnValue(5);

        const result = initiativeService.calculateFromRequest([
            { name: 'Goblin' },
        ]);

        expect(result).toEqual([{ combatant: 'Goblin', value: 5 }]);
    });

    it('generates quantity entries for a single request item', () => {
        vi.mocked(diceService.roll).mockReturnValue(4);

        const result = initiativeService.calculateFromRequest([
            { name: 'Goblin', quantity: 3 },
        ]);

        expect(result).toEqual([
            { combatant: 'Goblin', value: 4 },
            { combatant: 'Goblin', value: 4 },
            { combatant: 'Goblin', value: 4 },
        ]);
        expect(diceService.roll).toHaveBeenCalledTimes(3);
    });

    it('flattens results across multiple request items preserving order', () => {
        vi.mocked(diceService.roll)
            .mockReturnValueOnce(1)
            .mockReturnValueOnce(2)
            .mockReturnValueOnce(3);

        const result = initiativeService.calculateFromRequest([
            { name: 'Goblin', quantity: 2 },
            { name: 'Orco', quantity: 1 },
        ]);

        expect(result).toEqual([
            { combatant: 'Goblin', value: 1 },
            { combatant: 'Goblin', value: 2 },
            { combatant: 'Orco', value: 3 },
        ]);
    });

    it('passes the request item options through to diceService.roll', () => {
        vi.mocked(diceService.roll).mockReturnValue(6);

        initiativeService.calculateFromRequest([
            { name: 'Goblin', modifier: 2, merit: true, dices: 2 },
        ]);

        expect(diceService.roll).toHaveBeenCalledWith(
            expect.objectContaining({ modifier: 2, merit: true, dices: 2 }),
        );
    });

    it('returns an empty array when the request is empty', () => {
        const result = initiativeService.calculateFromRequest([]);

        expect(result).toEqual([]);
        expect(diceService.roll).not.toHaveBeenCalled();
    });
});
