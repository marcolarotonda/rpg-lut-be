import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import {
    deleteItemSchema,
    patchItemsSchema,
    postItemsSchema,
} from './schema/items.schema.js';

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
        const { userId } = req.user;
        const body = req.body;
        await typedApp.itemsService.update(itemId, body, userId);
        res.status(200).send({ message: 'updated' });
    });

    typedApp.delete('/items/:itemId', deleteItemSchema, async (req, res) => {
        const { itemId } = req.params;
        const { userId } = req.user;
        await typedApp.itemsService.delete(itemId, userId);
        res.status(204).send(null);
    });
};

export default itemsRoute;
