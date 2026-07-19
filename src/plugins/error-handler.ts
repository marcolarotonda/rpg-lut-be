import {
    UserAlreadyRegisteredError,
    UserInsertError,
    UserNotFoundError,
} from '@/errors/users.errors.js';
import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

export default fp(async (app: FastifyInstance) => {
    app.setErrorHandler((err, req, res) => {
        req.log.error(err);

        if (err instanceof UserAlreadyRegisteredError) {
            res.code(409).send({ message: err.message });
        } else if (err instanceof UserNotFoundError) {
            res.code(404).send({ message: err.message });
        } else if (err instanceof UserInsertError) {
            res.code(500).send({ message: err.message });
        }
    });
});
