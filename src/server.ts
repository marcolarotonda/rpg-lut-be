import build from '@/app.js';
import type { Config, Container, PublicKeyResponse } from '@/types.js';
import 'dotenv/config';

import { createDb } from './db/db.js';
import { createCharacteristicValuesRepo } from './repository/characteristic-values.repo.js';
import { createCharacteristicsRepo } from './repository/characteristics-repo.js';
import { createCharactersRepo } from './repository/characters.repo.js';
import { createClassesRepo } from './repository/classes.repo.js';
import { createItemsRepo } from './repository/items.repo.js';
import { createRacesRepo } from './repository/races.repo.js';
import { createUsersRepo } from './repository/users.repo.js';
import { createCharactersService } from './service/characters.service.js';
import { createClassesService } from './service/classes.service.js';
import { createDiceService } from './service/dice.service.js';
import { createItemsService } from './service/items.service.js';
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
    const usersRepo = createUsersRepo(dbContainer.db);
    const userService = createUsersService(usersRepo);
    const racesRepo = createRacesRepo(dbContainer.db);
    const racesService = createRacesService(racesRepo);
    const classesRepo = createClassesRepo(dbContainer.db);
    const classesService = createClassesService(classesRepo);
    const charactersRepo = createCharactersRepo(dbContainer.db);
    const characteristicsRepo = createCharacteristicsRepo(dbContainer.db);
    const characteristicValuesRepo = createCharacteristicValuesRepo(
        dbContainer.db,
    );
    const diceService = createDiceService();
    const charactersService = createCharactersService(
        dbContainer.db,
        charactersRepo,
        racesRepo,
        classesRepo,
        characteristicsRepo,
        characteristicValuesRepo,
        diceService,
    );
    const itemsRepo = createItemsRepo(dbContainer.db);
    const itemsService = createItemsService(itemsRepo, charactersRepo);
    return {
        apiPrefix: config.apiPrefix,
        dbContainer: dbContainer,
        userService: userService,
        racesService: racesService,
        classesService: classesService,
        charactersService: charactersService,
        itemsService: itemsService,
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
