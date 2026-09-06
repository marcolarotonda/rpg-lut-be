import type { Services } from '@/types.js';
import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

export default fp(async (app: FastifyInstance, services: Services) => {
    app.decorate('usersService', services.userService);
    app.decorate('racesService', services.racesService);
    app.decorate('classesService', services.classesService);
    app.decorate('charactersService', services.charactersService);
    app.decorate('itemsService', services.itemsService);
    app.decorate(
        'characteristicValuesService',
        services.characteristicValuesService,
    );
    app.decorate(
        'characterClassAbilitiesService',
        services.characterClassAbilitiesService,
    );
    app.decorate('classAbilitiesService', services.classAbilitiesService);
    app.decorate('initiativeService', services.initiativeService);
    app.decorate('initiativeEventsService', services.initiativeEventsService);
});
