import type { Db } from '@/db/db.js';
import type { Characteristic } from '@/db/schema/characteristics.js';

export function createCharacteristicsRepo(db: Db) {
    return {
        findAll: async (): Promise<Characteristic[]> => {
            return await db.query.characteristics.findMany();
        },
    };
}

export type CharacteristicsRepo = ReturnType<typeof createCharacteristicsRepo>;
