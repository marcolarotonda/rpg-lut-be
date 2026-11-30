// Demo data (invented): the demo users and the player's character.
import type { CharacteristicName } from './rules.js';

/** The auth-server ids of the demo users. */
export const DEMO_MASTER_USER_ID = 'a0000000-0000-4000-8000-000000000001';
export const DEMO_PLAYER_USER_ID = 'a0000000-0000-4000-8000-000000000002';

/**
 * Brina Fogliascura: a Silvano Erborista after a couple of sessions. Health, mana
 * and characteristics follow from race and class, as in characters.service.ts.
 */
export const DEMO_CHARACTER: {
    name: string;
    race: string;
    class: string;
    healthLost: number;
    manaSpent: number;
    gold: number;
    exp: number;
    merit: CharacteristicName;
    classAbilities: string[];
    items: {
        name: string;
        description?: string;
        quantity: number;
        value: number;
    }[];
} = {
    name: 'Brina Fogliascura',
    race: 'Silvano',
    class: 'Erborista',
    healthLost: 2,
    manaSpent: 1,
    gold: 95,
    exp: 4,
    merit: 'Percezione',
    classAbilities: ['Impiastro', 'Conoscere le Erbe'],
    items: [
        {
            name: 'Bastone di frassino',
            description: 'Nodoso, con una pietra di fiume legata in cima.',
            quantity: 1,
            value: 15,
        },
        {
            name: 'Erbe essiccate',
            description: 'Mazzetti di salvia, iperico e radice amara.',
            quantity: 6,
            value: 2,
        },
        { name: 'Lanterna', quantity: 1, value: 10 },
    ],
};
