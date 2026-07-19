import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import { getClassesSchema } from './schema/classes.schema.js';

const classesRoutes = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.get('/classes', getClassesSchema, async (_req, res) => {
        const classes = await typedApp.classesService.findAll();
        res.send(classes);
    });
};

export default classesRoutes;
