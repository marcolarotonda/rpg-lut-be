import Type from 'typebox';

const MessageSchema = Type.Object({
    message: Type.String({}),
});

const ClassAbilityIdBody = Type.Object({
    classAbilityId: Type.Number(),
});

export const postCharacterClassAbilitiesSchema = {
    schema: {
        body: ClassAbilityIdBody,
        response: {
            201: Type.Null(),
            404: MessageSchema,
            409: MessageSchema,
        },
    },
};

export const deleteCharacterClassAbilitiesSchema = {
    schema: {
        body: ClassAbilityIdBody,
        response: {
            204: Type.Null(),
            404: MessageSchema,
        },
    },
};
