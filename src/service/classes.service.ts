import type { ClassWithDoubleDicesAndAbilities } from '@/db/schema/classes.js';
import type { ClassesRepo } from '@/repository/classes.repo.js';

export function createClassesService(classesRepo: ClassesRepo) {
    return {
        findAll: async (): Promise<ClassWithDoubleDicesAndAbilities[]> => {
            return await classesRepo.findAll();
        },
        findById: async (
            classId: number,
        ): Promise<ClassWithDoubleDicesAndAbilities | undefined> => {
            return await classesRepo.findById(classId);
        },
    };
}
export type ClassesService = ReturnType<typeof createClassesService>;
