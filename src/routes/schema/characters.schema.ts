import { Type } from 'typebox';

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
