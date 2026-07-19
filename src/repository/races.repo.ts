import type { Db } from '@/db/db.js';
import type { Race } from '@/db/schema/races.js';

export function createRacesRepo(db: Db) {
    return {
        findAll: async (): Promise<Race[]> => {
            const races = await db.query.races.findMany({
                with: {
                    abilities: true,
                    modifiers: {
                        with: {
                            characteristic: true,
                        },
                    },
                },
            });
            return races;
        },
    };
}

export type RacesRepo = ReturnType<typeof createRacesRepo>;
