import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import { postCharacterSchema } from './schema/characters.schema.js';

const charactersRoutes = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.post('/characters', postCharacterSchema, async (req, res) => {
        const { userId } = req.user;
        const body = req.body;
        await typedApp.charactersService.createCharacter({ userId, ...body });
        res.status(201).send({ message: 'created' });
    });
};

export default charactersRoutes;
