import build from '@/app.js';
import type { Config, Container, PublicKeyResponse } from '@/types.js';
import 'dotenv/config';

import { createDb } from './db/db.js';
import { createClassesRepo } from './repository/classes.repo.js';
import { createRacesRepo } from './repository/races.repo.js';
import { createUsersRepo } from './repository/users.repo.js';
import { createClassesService } from './service/classes.service.js';
import { createRacesService } from './service/races.service.js';
import { createUsersService } from './service/user.service.js';

const start = async () => {
    const config = readConfig();
    const container = await buildContainer(config);
    const app = build(container, {
        logger: {
            level: 'info',
            transport: {
                target: 'pino-pretty',
            },
        },
    });
    try {
        await app.listen({ port: config.serverPort });
    } catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};

await start();

async function buildContainer(config: Config): Promise<Container> {
    const jwtPublicKey = await getAuthPublicKey(config.authServiceUrl);
    const dbContainer = createDb(config.databaseUrl);
    const userService = createUsersService(createUsersRepo(dbContainer.db));
    const racesService = createRacesService(createRacesRepo(dbContainer.db));
    const classesService = createClassesService(
        createClassesRepo(dbContainer.db),
    );
    return {
        dbContainer: dbContainer,
        userService: userService,
        racesService: racesService,
        classesService: classesService,
        frontendUrl: config.frontendUrl,
        authServiceUrl: config.authServiceUrl,
        jwtPublicKey: jwtPublicKey,
    };
}
function readConfig(): Config {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        throw new Error('DATABASE_URL missing');
    }
    const apiPrefix = process.env.API_PREFIX;
    if (!apiPrefix) {
        throw new Error('API_PREFIX missing');
    }
    const frontendUrl = process.env.FRONTEND_URL;
    if (!frontendUrl) {
        throw new Error('FRONTEND_URL missing');
    }
    const authServiceUrl = process.env.AUTH_SERVICE_URL;
    if (!authServiceUrl) {
        throw new Error('AUTH_SERVICE_URL missing');
    }
    const serverPortString = process.env.SERVER_PORT;
    let serverPort;
    if (
        !serverPortString ||
        !Number.isInteger(Number.parseInt(serverPortString))
    ) {
        serverPort = 3000;
    } else {
        serverPort = Number.parseInt(serverPortString);
    }
    return {
        databaseUrl,
        apiPrefix,
        frontendUrl,
        authServiceUrl,
        serverPort,
    };
}

async function getAuthPublicKey(authServiceUrl: string): Promise<string> {
    const res = await fetch(`${authServiceUrl}/public-key`);
    if (!res.ok) {
        throw new Error(
            `Failed to fetch public key: ${res.status} ${res.statusText}`,
        );
    }
    const json = (await res.json()) as PublicKeyResponse;
    const jwtPublicKey = json.publicKey;
    return jwtPublicKey;
}
