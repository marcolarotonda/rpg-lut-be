import type { ClassAbilitiesRepo } from '@/repository/class-abilities.repo.js';

export function createClassAbilitiesService(
    classAbilitiesRepo: ClassAbilitiesRepo,
) {
    return {
        findByClassId: async (classId: number) => {
            return await classAbilitiesRepo.findByClassId(classId);
        },
    };
}

export type ClassAbilitiesService = ReturnType<
    typeof createClassAbilitiesService
>;
