import Type from 'typebox';

const MessageSchema = Type.Object({
    message: Type.String({}),
});

const InsertedItemSchema = Type.Object({
    itemId: Type.Integer({}),
});

const PostItemBodySchema = Type.Object({
    name: Type.String({}),
    characterId: Type.Integer({}),
    description: Type.Optional(Type.String({})),
    quantity: Type.Optional(Type.Integer({ minimum: 1 })),
    value: Type.Optional(Type.Integer({ minimum: 0 })),
});

export const postItemsSchema = {
    schema: {
        body: PostItemBodySchema,
        response: {
            201: InsertedItemSchema,
            401: MessageSchema,
            500: MessageSchema,
        },
    },
};
