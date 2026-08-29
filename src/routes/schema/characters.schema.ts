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

const CharacteristicSchema = Type.Object({
    id: Type.Number({}),
    name: Type.String({}),
    order: Type.Number({}),
});
const CharacteristicValuesSchema = Type.Object({
    id: Type.Number({}),
    modifier: Type.Number({}),
    characterId: Type.Number({}),
    characteristicId: Type.Number({}),
    dices: Type.Integer({ minimum: 1 }),
    merit: Type.Boolean({}),
    characteristic: CharacteristicSchema,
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

const ItemSchema = Type.Object({
    id: Type.Number(),
    characterId: Type.Number(),
    name: Type.String(),
    description: Type.Union([Type.String(), Type.Null()]),
    value: Type.Union([Type.Number(), Type.Null()]),
    quantity: Type.Number(),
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
    exp: Type.Number({}),
    characteristicValues: Type.Array(CharacteristicValuesSchema),
    classAbilities: Type.Array(ClassAbilitiesSchema),
    race: RaceSchema,
    class: ClassSchema,
    items: Type.Array(ItemSchema),
});

export const getCharacterSchema = {
    schema: {
        response: {
            200: CharacterSchema,
            404: MessageSchema,
        },
    },
};

const PatchCharacterBody = Type.Partial(
    Type.Object({
        name: Type.String(),
        armor: Type.Integer(),
        actualHealth: Type.Integer(),
        maxHealth: Type.Integer(),
        actualMana: Type.Integer(),
        maxMana: Type.Integer(),
        exp: Type.Integer(),
        gold: Type.Integer(),
    }),
);

export const patchCharactersSchema = {
    schema: {
        body: PatchCharacterBody,
        response: {
            200: MessageSchema,
            404: MessageSchema,
        },
    },
};

export const deleteCharacterSchema = {
    schema: {
        response: {
            204: Type.Null(),
            404: MessageSchema,
        },
    },
};
