import Type from 'typebox';

const CharacteristicSchema = Type.Object({
    id: Type.Number(),
    name: Type.String(),
    order: Type.Number(),
});

export const ClassAbilitiesSchema = Type.Object({
    id: Type.Number(),
    name: Type.String(),
    tag: Type.Union([Type.String(), Type.Null()]),
    description: Type.String(),
});

const ClassSchema = Type.Object({
    id: Type.Number(),
    name: Type.String(),
    healthModifier: Type.Number(),
    manaModifier: Type.Number(),
    doubleDices: Type.Array(CharacteristicSchema),
    abilities: Type.Array(ClassAbilitiesSchema),
});

const ClassesSchema = Type.Array(ClassSchema);

export const getClassesSchema = {
    schema: {
        response: {
            200: ClassesSchema,
        },
    },
};
