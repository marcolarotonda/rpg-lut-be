import type { Container } from '@/types.js';
import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

export default fp(async (app: FastifyInstance, container: Container) => {
    app.decorate('usersService', container.userService);
    app.decorate('racesService', container.racesService);
    app.decorate('classesService', container.classesService);
    app.decorate('charactersService', container.charactersService);
});
