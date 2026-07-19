import type { Class } from '@/db/schema/classes.js';
import type { ClassesRepo } from '@/repository/classes.repo.js';

export function createClassesService(classesRepo: ClassesRepo) {
    return {
        findAll: async (): Promise<Class[]> => {
            return await classesRepo.findAll();
        },
    };
}
export type ClassesService = ReturnType<typeof createClassesService>;
