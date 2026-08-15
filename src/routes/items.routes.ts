import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import { patchItemsSchema, postItemsSchema } from './schema/items.schema.js';

const itemsRoute = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.post('/items', postItemsSchema, async (req, res) => {
        const { userId } = req.user;
        const item = req.body;
        const inserted = await typedApp.itemsService.insert(item, userId);
        res.status(201).send(inserted);
    });

    typedApp.patch('/items/:itemId', patchItemsSchema, async (req, res) => {
        const { itemId } = req.params;
        const body = req.body;
        await typedApp.itemsService.update({ id: itemId, ...body });
        res.status(200).send({ message: 'updated' });
    });
};

export default itemsRoute;
