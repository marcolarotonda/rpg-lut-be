import { Type } from 'typebox';

const MessageSchema = Type.Object({
    message: Type.String({}),
});

export const getUserSchema = {
    schema: {
        response: {
            200: MessageSchema,
            404: MessageSchema,
        },
    },
};

export const postUserSchema = {
    schema: {
        response: {
            201: MessageSchema,
            409: MessageSchema,
            500: MessageSchema,
        },
    },
};
