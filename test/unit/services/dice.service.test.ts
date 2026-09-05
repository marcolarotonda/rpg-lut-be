import { NegativeDicesError } from '@/errors/dice.errors.js';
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
    it('throw NegativeDicesError dices is < 0', () => {
        expect(() => diceService.roll({ dices: -1 })).toThrow(
            NegativeDicesError,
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

    it('rolls two dice when dices = 2 and takes the max', () => {
        const randomSpy = vi.spyOn(Math, 'random');
        randomSpy.mockReturnValueOnce(0.2);
        randomSpy.mockReturnValueOnce(0.9);
        const result = diceService.roll({ dices: 2 });
        expect(result).toBe(9);
        expect(randomSpy).toHaveBeenCalledTimes(2);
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
