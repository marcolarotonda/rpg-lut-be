import Type from 'typebox';

const MessageSchema = Type.Object({
    message: Type.String({}),
});

const PostCharacterClassAbilitiesBody = Type.Object({
    classAbilityId: Type.Number(),
});
export const postCharacterClassAbilitiesSchema = {
    schema: {
        body: PostCharacterClassAbilitiesBody,
        response: {
            201: Type.Null(),
            404: MessageSchema,
            409: MessageSchema,
        },
    },
};
