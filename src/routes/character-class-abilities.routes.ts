import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import {
    deleteCharacterClassAbilitiesSchema,
    postCharacterClassAbilitiesSchema,
} from './schema/character-class-abilities.schema.js';

const characterClassAbilitiesRoutes = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.post(
        '/character-class-abilities',
        postCharacterClassAbilitiesSchema,
        async (req, res) => {
            const { userId } = req.user;
            const { classAbilityId } = req.body;
            await typedApp.characterClassAbilitiesService.addClassAbilityToCharacter(
                userId,
                classAbilityId,
            );
            res.status(201).send(null);
        },
    );

    typedApp.delete(
        '/character-class-abilities',
        deleteCharacterClassAbilitiesSchema,
        async (req, res) => {
            const { userId } = req.user;
            const { classAbilityId } = req.body;
            await typedApp.characterClassAbilitiesService.deleteClassAbilityFromCharacter(
                userId,
                classAbilityId,
            );
            res.status(204).send(null);
        },
    );
};

export default characterClassAbilitiesRoutes;
