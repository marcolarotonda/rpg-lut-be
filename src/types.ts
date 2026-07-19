import type { DbContainer } from './db/db.js';
import type { ClassesService } from './service/classes.service.js';
import type { RacesService } from './service/races.service.js';
import type { UserService } from './service/user.service.js';

export type Config = {
    databaseUrl: string;
    apiPrefix: string;
    frontendUrl: string;
    authServiceUrl: string;
    serverPort: number;
};

export type Container = {
    dbContainer: DbContainer;
    userService: UserService;
    racesService: RacesService;
    classesService: ClassesService;
    frontendUrl: string;
    authServiceUrl: string;
    jwtPublicKey: string;
};

export type PublicKeyResponse = {
    publicKey: string;
};
