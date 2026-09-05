import characterClassAbilitiesRoutes from '@/routes/character-class-abilities.routes.js';
import characteristicValuesRoutes from '@/routes/characteristic-values.routes.js';
import charactersRoutes from '@/routes/characters.routes.js';
import classAbilitiesRoutes from '@/routes/class-abilities.routes.js';
import classesRoutes from '@/routes/classes.routes.js';
import initiativeRoutes from '@/routes/initiative.routes.js';
import itemsRoute from '@/routes/items.routes.js';
import racesRoutes from '@/routes/races.routes.js';
import userRoutes from '@/routes/users.routes.js';
import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

export default fp(async (app: FastifyInstance) => {
    app.register(userRoutes);
    app.register(racesRoutes);
    app.register(classesRoutes);
    app.register(charactersRoutes);
    app.register(itemsRoute);
    app.register(characteristicValuesRoutes);
    app.register(characterClassAbilitiesRoutes);
    app.register(classAbilitiesRoutes);
    app.register(initiativeRoutes);
});
