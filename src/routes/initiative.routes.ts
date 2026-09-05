import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import {
    deleteInitiativeSchema,
    getInitiativeSchema,
    postInitiativeAddSchema,
    postInitiativeSchema,
} from './schema/initiative.schema.js';

const initiativeRoutes = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.get('/initiative', getInitiativeSchema, async (_req, res) => {
        const initiative = await typedApp.initiativeService.retrieve();
        res.status(200).send(initiative);
    });

    typedApp.post('/initiative', postInitiativeSchema, async (_req, res) => {
        const initiative = await typedApp.initiativeService.calculate();
        res.status(200).send(initiative);
    });

    typedApp.delete(
        '/initiative',
        deleteInitiativeSchema,
        async (_req, res) => {
            await typedApp.initiativeService.delete();
            res.status(204).send(null);
        },
    );

    typedApp.post(
        '/initiative/add',
        postInitiativeAddSchema,
        async (req, res) => {
            const add = req.body;
            const initiative =
                await typedApp.initiativeService.calculateFromRequest(add);
            res.status(200).send(initiative);
        },
    );
};

export default initiativeRoutes;
