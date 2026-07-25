import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import { getRacesSchema } from './schema/races.schema.js';

const racesRoutes = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.get('/races', getRacesSchema, async (_req, res) => {
        const races = await typedApp.racesService.findAll();
        res.send(races);
    });
};

export default racesRoutes;
