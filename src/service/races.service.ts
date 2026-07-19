import type { Race } from '@/db/schema/races.js';
import type { RacesRepo } from '@/repository/races.repo.js';

export function createRacesService(racesRepo: RacesRepo) {
    return {
        findAll: async (): Promise<Race[]> => {
            return await racesRepo.findAll();
        },
    };
}

export type RacesService = ReturnType<typeof createRacesService>;
