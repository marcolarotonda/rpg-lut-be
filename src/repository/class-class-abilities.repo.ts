import type { Db } from '@/db/db.js';
import { type ClassClassAbility, classClassAbilities } from '@/db/index.js';
import { and, eq } from 'drizzle-orm';

export function createClassClassAbilitiesRepo(db: Db) {
    return {
        findByClassAndClassAbility: async (
            classId: number,
            classAbilityId: number,
        ): Promise<ClassClassAbility | undefined> => {
            return await db.query.classClassAbilities.findFirst({
                where: and(
                    eq(classClassAbilities.classId, classId),
                    eq(classClassAbilities.classAbilityId, classAbilityId),
                ),
            });
        },
        findByClass: async (classId: number): Promise<ClassClassAbility[]> => {
            return await db.query.classClassAbilities.findMany({
                where: eq(classClassAbilities.classId, classId),
            });
        },
    };
}

export type ClassClassAbilityRepo = ReturnType<
    typeof createClassClassAbilitiesRepo
>;
