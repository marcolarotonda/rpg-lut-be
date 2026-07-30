import { Type } from 'typebox';

export const RaceAbilitySchema = Type.Object({
    id: Type.Number(),
    name: Type.String(),
    description: Type.String(),
});

const CharacteristicSchema = Type.Object({
    id: Type.Integer(),
    name: Type.String(),
});

const RaceModifierSchema = Type.Object({
    modifier: Type.Number(),
    characteristic: CharacteristicSchema,
});

const RaceSchema = Type.Object({
    id: Type.Number(),
    name: Type.String(),
    health: Type.Number(),
    mana: Type.Number(),
    abilities: Type.Array(RaceAbilitySchema),
    modifiers: Type.Array(RaceModifierSchema),
});

const RacesSchema = Type.Array(RaceSchema);

export const getRacesSchema = {
    schema: {
        response: {
            200: RacesSchema,
        },
    },
};
