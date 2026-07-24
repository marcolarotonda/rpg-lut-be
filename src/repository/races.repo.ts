import type { Db } from '@/db/db.js';
import {
    type RaceWithAbilitiesAndModifiers,
    races,
} from '@/db/schema/races.js';
import { eq } from 'drizzle-orm';

export function createRacesRepo(db: Db) {
    return {
        findAll: async (): Promise<RaceWithAbilitiesAndModifiers[]> => {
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
        findById: async (
            id: number,
        ): Promise<RaceWithAbilitiesAndModifiers | undefined> => {
            const race = await db.query.races.findFirst({
                with: {
                    abilities: true,
                    modifiers: {
                        with: {
                            characteristic: true,
                        },
                    },
                },
                where: eq(races.id, id),
            });
            return race;
        },
    };
}

export type RacesRepo = ReturnType<typeof createRacesRepo>;
