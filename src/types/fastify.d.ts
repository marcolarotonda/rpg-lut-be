import type { CharacterClassAbilitiesService } from '@/service/character-class-abilities.service.ts';
import type { CharacteristicValuesService } from '@/service/characteristic-values.service.ts';
import type { CharactersService } from '@/service/characters.service.ts';
import type { ClassAbilitiesService } from '@/service/class-abilities.service.ts';
import type { ClassesService } from '@/service/classes.service.ts';
import type { InitiativeEventsService } from '@/service/initiative-events.service.ts';
import type { InitiativeService } from '@/service/initiative.service.ts';
import type { ItemsService } from '@/service/items.service.ts';
import type { RacesService } from '@/service/races.service.ts';
import type { UsersService } from '@/service/user.service.ts';

declare module 'fastify' {
    interface FastifyInstance {
        usersService: UsersService;
        racesService: RacesService;
        classesService: ClassesService;
        charactersService: CharactersService;
        itemsService: ItemsService;
        characteristicValuesService: CharacteristicValuesService;
        characterClassAbilitiesService: CharacterClassAbilitiesService;
        classAbilitiesService: ClassAbilitiesService;
        initiativeService: InitiativeService;
        initiativeEventsService: InitiativeEventsService;
    }
}
