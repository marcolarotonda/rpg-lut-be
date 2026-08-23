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
            403: MessageSchema,
            500: MessageSchema,
        },
    },
};

const PatchItemBodySchema = Type.Partial(
    Type.Object({
        name: Type.String(),
        description: Type.String(),
        quantity: Type.Number(),
        value: Type.Number(),
    }),
    {
        minProperties: 1,
    },
);

const ItemIdParamSchema = Type.Object({
    itemId: Type.Number(),
});

export const patchItemsSchema = {
    schema: {
        params: ItemIdParamSchema,
        body: PatchItemBodySchema,
        response: {
            200: MessageSchema,
            403: MessageSchema,
            404: MessageSchema,
            500: MessageSchema,
        },
    },
};

export const deleteItemSchema = {
    schema: {
        params: ItemIdParamSchema,
        response: {
            204: Type.Null(),
            403: MessageSchema,
            404: MessageSchema,
            500: MessageSchema,
        },
    },
};
