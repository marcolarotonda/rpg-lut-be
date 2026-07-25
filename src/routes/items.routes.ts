import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import { postItemsSchema } from './schema/items.schema.js';

const itemsRoute = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.post('/items', postItemsSchema, async (req, res) => {
        const { userId } = req.user;
        const item = req.body;
        const inserted = await typedApp.itemsService.insert(item, userId);
        res.status(201).send(inserted);
    });
};

export default itemsRoute;
