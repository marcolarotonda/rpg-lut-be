import Type from 'typebox';

import { MessageSchema } from './common.schema.js';

const InitiativeSchema = Type.Array(
    Type.Object({
        combatant: Type.String(),
        value: Type.Number(),
        order: Type.Number(),
    }),
);
export const getInitiativeSchema = {
    schema: {
        response: {
            200: InitiativeSchema,
        },
    },
};
export const postInitiativeSchema = {
    schema: {
        response: {
            200: InitiativeSchema,
            404: MessageSchema,
        },
    },
};

export const deleteInitiativeSchema = {
    schema: {
        response: {
            204: Type.Null(),
        },
    },
};

const PatchInitiativeSchemaBody = Type.Object({
    name: Type.Optional(Type.String()),
    value: Type.Optional(Type.Number()),
    order: Type.Optional(Type.Number()),
});

const InitiativeItemIdParamSchema = Type.Object({
    id: Type.Number()
})



export const patchInitiativeSchema = {
    schema: {
        params: InitiativeItemIdParamSchema,
        body: PatchInitiativeSchemaBody,
        response: {
            204: Type.Null(),
        },
    },
};

const PostInitiativeAddBodySchema = Type.Array(
    Type.Object({
        name: Type.String(),
        modifier: Type.Optional(Type.Number()),
        dices: Type.Optional(Type.Number({ minimum: 1 })),
        quantity: Type.Optional(Type.Number({ minimum: 1 })),
        merit: Type.Optional(Type.Boolean()),
    }),
);

export const postInitiativeAddSchema = {
    schema: {
        body: PostInitiativeAddBodySchema,
        response: {
            200: InitiativeSchema,
        },
    },
};
