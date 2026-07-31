import { Type } from 'typebox';

import { ClassAbilitiesSchema } from './classes.schema.js';
import { RaceAbilitySchema } from './races.schema.js';

export const MessageSchema = Type.Object({
    message: Type.String({}),
});

const PostCharacterBodySchema = Type.Object({
    name: Type.String({}),
    raceId: Type.Integer({}),
    classId: Type.Integer({}),
});

export const postCharacterSchema = {
    schema: {
        body: PostCharacterBodySchema,
        response: {
            201: MessageSchema,
        },
    },
};

const CharacteristicValuesSchema = Type.Object({
    id: Type.Number({}),
    modifier: Type.Number({}),
    characterId: Type.Number({}),
    characteristicId: Type.Number({}),
    doubleDice: Type.Boolean({}),
    merit: Type.Boolean({}),
});

const RaceSchema = Type.Object({
    id: Type.Number(),
    name: Type.String(),
    health: Type.Number(),
    mana: Type.Number(),
    abilities: Type.Array(RaceAbilitySchema),
});

export const ClassSchema = Type.Object({
    id: Type.Number(),
    name: Type.String(),
    healthModifier: Type.Number(),
    manaModifier: Type.Number(),
});

const CharacterSchema = Type.Object({
    id: Type.Number({}),
    name: Type.String({}),
    armor: Type.Number({}),
    maxHealth: Type.Number({}),
    actualHealth: Type.Number({}),
    actualMana: Type.Number({}),
    maxMana: Type.Number({}),
    gold: Type.Number({}),
    characteristicValues: Type.Array(CharacteristicValuesSchema),
    classAbilities: Type.Array(ClassAbilitiesSchema),
    race: RaceSchema,
    class: ClassSchema,
});

export const getCharacterSchema = {
    schema: {
        response: {
            200: CharacterSchema,
            404: MessageSchema,
        },
    },
};
