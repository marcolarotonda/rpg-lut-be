import { ClassAbilityNotFound } from '@/errors/class-abilities.errors.js';
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';

import { getClassAbilitiesSchema } from './schema/class-abilities.schema.js';

const classAbilitiesRoutes = async (app: FastifyInstance) => {
    const typedApp = app.withTypeProvider<TypeBoxTypeProvider>();

    typedApp.get(
        '/class-abilities',
        getClassAbilitiesSchema,
        async (req, res) => {
            const { classId } = req.query;
            const abilities =
                await typedApp.classAbilitiesService.findByClassId(classId);
            if (!abilities) {
                throw new ClassAbilityNotFound(classId);
            }
            res.status(200).send(abilities);
        },
    );
};

export default classAbilitiesRoutes;
