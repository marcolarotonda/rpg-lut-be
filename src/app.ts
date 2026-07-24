import type { Container } from '@/types.js';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import Fastify from 'fastify';

import { authenticate } from './hooks/auth.hooks.js';
import errorHandler from './plugins/error-handler.js';
import jwt from './plugins/jwt.js';
import charactersRoutes from './routes/characters.routes.js';
import classesRoutes from './routes/classes.routes.js';
import racesRoutes from './routes/races.routes.js';
import userRoutes from './routes/users.routes.js';

export default function build(container: Container, opts = {}) {
    const app = Fastify(opts);
    app.decorate('usersService', container.userService);
    app.decorate('racesService', container.racesService);
    app.decorate('classesService', container.classesService);
    app.decorate('charactersService', container.charactersService);
    app.decorate('jwtPublicKey', container.jwtPublicKey);
    app.register(swagger);
    app.register(jwt, {
        publicKey: container.jwtPublicKey,
    });
    app.register(cors, {
        origin: container.frontendUrl,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Authorization', 'Content-Type'],
    });
    app.register(errorHandler);
    app.addHook('onRequest', authenticate);
    app.register(userRoutes);
    app.register(racesRoutes);
    app.register(classesRoutes);
    app.register(charactersRoutes);
    return app;
}
