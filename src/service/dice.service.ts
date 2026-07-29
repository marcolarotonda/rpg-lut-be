import { NegativeAdditionalDicesError } from '@/errors/dice.errors.js';

export type DiceSize = 4 | 6 | 8 | 10 | 12 | 20;
export type RollOptions = {
    dice?: DiceSize;
    modifier?: number;
    double?: boolean;
    additionalDices?: number;
    merit?: boolean;
};
export function createDiceService() {
    return {
        roll: (options: RollOptions = {}): number => {
            const {
                dice = 10,
                modifier = 0,
                double = false,
                additionalDices = 0,
                merit = false,
            } = options;

            if (additionalDices < 0) {
                throw new NegativeAdditionalDicesError(additionalDices);
            }

            const diceCount = 1 + Number(double) + additionalDices;

            const results = Array.from({ length: diceCount }, () =>
                rollWithMerit(dice, merit),
            );

            return Math.max(...results) + modifier;
        },
    };
}

function rollWithMerit(dice: DiceSize, merit: boolean): number {
    let result = rollDice(dice);
    if (merit && result <= 2) {
        result = rollDice(dice);
    }
    return result;
}

function rollDice(dice: DiceSize): number {
    return Math.ceil(Math.random() * dice);
}

export type DiceService = ReturnType<typeof createDiceService>;
