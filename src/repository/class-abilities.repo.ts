import type { Db } from '@/db/db.js';
import { type ClassAbility, classClassAbilities } from '@/db/index.js';
import { eq } from 'drizzle-orm';

export function createClassAbilitiesRepo(db: Db) {
    return {
        findByClassId: async (classId: number): Promise<ClassAbility[]> => {
            const rows = await db.query.classClassAbilities.findMany({
                columns: {},
                with: {
                    ability: true,
                },
                where: eq(classClassAbilities.classId, classId),
            });
            return rows.map((row) => row.ability);
        },
    };
}

export type ClassAbilitiesRepo = ReturnType<typeof createClassAbilitiesRepo>;
