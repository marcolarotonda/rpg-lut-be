import { NegativeDicesError } from '@/errors/dice.errors.js';

export type DiceSize = 4 | 6 | 8 | 10 | 12 | 20;
export type RollOptions = {
    dice?: DiceSize;
    modifier?: number;
    dices?: number;
    merit?: boolean;
};
export function createDiceService() {
    return {
        roll: (options: RollOptions = {}): number => {
            const {
                dice = 10,
                modifier = 0,
                dices = 1,
                merit = false,
            } = options;

            if (dices < 0) {
                throw new NegativeDicesError(dices);
            }

            const results = Array.from({ length: dices }, () =>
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
