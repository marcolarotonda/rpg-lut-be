import Type from 'typebox';

const MessageSchema = Type.Object({
    message: Type.String(),
});

const ClassAbilityIdQuerystring = Type.Object({
    classId: Type.Number(),
});

const ClassAbilitySchema = Type.Object({
    id: Type.Number(),
    name: Type.String(),
    description: Type.String(),
    tag: Type.Union([Type.String(), Type.Null()]),
});

export const getClassAbilitiesSchema = {
    schema: {
        querystring: ClassAbilityIdQuerystring,
        response: {
            200: Type.Array(ClassAbilitySchema),
            404: MessageSchema,
            500: MessageSchema,
        },
    },
};
