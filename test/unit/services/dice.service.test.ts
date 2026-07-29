import { NegativeAdditionalDicesError } from '@/errors/dice.errors.js';
import { type DiceService, createDiceService } from '@/service/dice.service.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let diceService: DiceService;

beforeEach(() => {
    diceService = createDiceService();
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('roll', () => {
    it('throw NegativeAdditionalDicesError additionalDices is < 0', () => {
        expect(() => diceService.roll({ additionalDices: -1 })).toThrow(
            NegativeAdditionalDicesError,
        );
    });

    it('rolls a single d10 by default and applies no modifier', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.62);
        const result = diceService.roll();
        expect(result).toBe(7);
    });

    it('applies the modifier to the result', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.62);
        const result = diceService.roll({ modifier: 3 });
        expect(result).toBe(10);
    });

    it('rolls two dice when double is true and takes the max', () => {
        const randomSpy = vi.spyOn(Math, 'random');
        randomSpy.mockReturnValueOnce(0.2);
        randomSpy.mockReturnValueOnce(0.9);
        const result = diceService.roll({ double: true });
        expect(result).toBe(9);
        expect(randomSpy).toHaveBeenCalledTimes(2);
    });

    it('rolls dice count = 1 + double + additionalDices', () => {
        const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.5);
        diceService.roll({ double: true, additionalDices: 2 });
        expect(randomSpy).toHaveBeenCalledTimes(4);
    });

    it('rerolls when merit is true and first roll is <= 2', () => {
        const randomSpy = vi.spyOn(Math, 'random');
        randomSpy.mockReturnValueOnce(0.1);
        randomSpy.mockReturnValueOnce(0.9);

        const result = diceService.roll({ merit: true });

        expect(result).toBe(9);
        expect(randomSpy).toHaveBeenCalledTimes(2);
    });

    it('does not reroll when merit is true but first roll is > 2', () => {
        const randomSpy = vi.spyOn(Math, 'random');
        randomSpy.mockReturnValueOnce(0.9);

        const result = diceService.roll({ merit: true });

        expect(result).toBe(9);
        expect(randomSpy).toHaveBeenCalledTimes(1);
    });

    it('uses the given dice size', () => {
        vi.spyOn(Math, 'random').mockReturnValue(1);
        const result = diceService.roll({ dice: 20 });
        expect(result).toBe(20);
    });
});
