import Type from 'typebox';

import { MessageSchema } from './common.schema.js';

const PatchCharacteristicValuesBody = Type.Intersect([
    Type.Object({
        characteristicId: Type.Number(),
    }),
    Type.Partial(
        Type.Object({
            modifier: Type.Number(),
            dices: Type.Number(),
            merit: Type.Boolean(),
        }),
    ),
]);

export const patchCharacteristicValuesSchema = {
    schema: {
        body: PatchCharacteristicValuesBody,
        response: {
            204: Type.Null(),
            404: MessageSchema,
            500: MessageSchema,
        },
    },
};
