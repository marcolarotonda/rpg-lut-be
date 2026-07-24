import Type from 'typebox';

const MessageSchema = Type.Object({
    message: Type.String({}),
});

const PostItemBodySchema = Type.Object({
    name: Type.String({}),
    characterId: Type.Integer({}),
    description: Type.String({}),
    quantity: Type.Integer({}),
    value: Type.Integer({}),
});

export const postItemsSchema = {
    schema: {
        body: PostItemBodySchema,
        response: {
            201: MessageSchema,
            401: MessageSchema,
            500: MessageSchema,
        },
    },
};
