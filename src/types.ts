import type { DbContainer } from './db/db.js';
import type { CharacterClassAbilitiesService } from './service/character-class-abilities.service.js';
import type { CharacteristicValuesService } from './service/characteristic-values.service.js';
import type { CharactersService } from './service/characters.service.js';
import type { ClassAbilitiesService } from './service/class-abilities.service.js';
import type { ClassesService } from './service/classes.service.js';
import type { InitiativeEventsService } from './service/initiative-events.service.js';
import type { InitiativeService } from './service/initiative.service.js';
import type { ItemsService } from './service/items.service.js';
import type { RacesService } from './service/races.service.js';
import type { UsersService } from './service/user.service.js';

export type Config = {
    databaseUrl: string;
    apiPrefix: string;
    frontendUrl: string;
    authServiceUrl: string;
    serverPort: number;
};

export type Container = {
    apiPrefix: string;
    dbContainer: DbContainer;
    services: Services;
    frontendUrl: string;
    authServiceUrl: string;
    jwtPublicKey: string;
};

export type PublicKeyResponse = {
    publicKey: string;
};

export type Services = {
    userService: UsersService;
    racesService: RacesService;
    classesService: ClassesService;
    charactersService: CharactersService;
    itemsService: ItemsService;
    characteristicValuesService: CharacteristicValuesService;
    characterClassAbilitiesService: CharacterClassAbilitiesService;
    classAbilitiesService: ClassAbilitiesService;
    initiativeService: InitiativeService;
    initiativeEventsService: InitiativeEventsService;
};
