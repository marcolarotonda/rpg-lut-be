import { characteristicValues } from './schema/characteristic-values.js';
import { characteristics } from './schema/characteristics.js';
import { characters } from './schema/characters.js';
import { classAbilities } from './schema/class-abilities.js';
import {
    classClassAbilities,
    classClassAbilitiesRelations,
} from './schema/class-class-abilities.js';
import {
    classDoubleDices,
    classDoubleDicesRelations,
} from './schema/class-double-dices.js';
import { classes, classesRelations } from './schema/classes.js';
import {
    raceAbilities,
    raceAbilitiesRelations,
} from './schema/race-abilities.js';
import {
    raceModifiers,
    raceModifiersRelations,
} from './schema/race-modifiers.js';
import { races } from './schema/races.js';
import { racesRelations } from './schema/races.js';
import { users } from './schema/users.js';

export const schema = {
    users,
    races,
    raceAbilities,
    raceModifiers,
    racesRelations,
    raceAbilitiesRelations,
    raceModifiersRelations,
    classes,
    classDoubleDices,
    classDoubleDicesRelations,
    classAbilities,
    classClassAbilities,
    classClassAbilitiesRelations,
    classesRelations,
    characters,
    characteristics,
    characteristicValues,
};
