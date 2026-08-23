import { AppError } from '@/errors/app.errors.js';
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import { patchCharacteristicValuesSchema } from './schema/characteristic-values.schema.js';

const characteristicValuesRoutes = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.patch(
        '/characteristic-values',
        {
            ...patchCharacteristicValuesSchema,
            preHandler: async (req) => {
                const hasUpdateField = ['modifier', 'dices', 'merit'].some(
                    (field) => field in req.body,
                );
                if (!hasUpdateField) {
                    throw new AppError(
                        'At least one of modifier, dices or merit must be provided',
                        400,
                    );
                }
            },
        },
        async (req, res) => {
            const { userId } = req.user;
            const { characteristicId, ...updateBody } = req.body;
            await typedApp.characteristicValuesService.updateValue(
                userId,
                characteristicId,
                updateBody,
            );
            res.status(204).send(null);
        },
    );
};

export default characteristicValuesRoutes;
