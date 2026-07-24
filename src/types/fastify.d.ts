import type { CharactersService } from '@/service/characters.service.ts';
import type { ClassesService } from '@/service/classes.service.ts';
import type { ItemsService } from '@/service/items.service.ts';
import type { RacesService } from '@/service/races.service.ts';
import type { UserService as UsersService } from '@/service/user.service.ts';

declare module 'fastify' {
    interface FastifyInstance {
        usersService: UsersService;
        racesService: RacesService;
        classesService: ClassesService;
        charactersService: CharactersService;
        itemsService: ItemsService;
    }
}
