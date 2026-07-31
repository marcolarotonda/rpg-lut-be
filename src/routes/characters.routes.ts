import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import {
    getCharacterSchema,
    postCharacterSchema,
} from './schema/characters.schema.js';

const charactersRoutes = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.post('/characters', postCharacterSchema, async (req, res) => {
        const { userId } = req.user;
        const body = req.body;
        await typedApp.charactersService.createCharacter({ userId, ...body });
        res.status(201).send({ message: 'created' });
    });

    typedApp.get('/characters', getCharacterSchema, async (req, res) => {
        const { userId } = req.user;
        const character =
            await typedApp.charactersService.findActiveByUserId(userId);
        res.status(200).send(character);
    });
};

export default charactersRoutes;
