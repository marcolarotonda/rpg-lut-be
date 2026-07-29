import type { User } from '@/db/schema/users.js';
import {
    UserAlreadyRegisteredError,
    UserNotFoundError,
} from '@/errors/users.errors.js';
import type { UsersRepo } from '@/repository/users.repo.js';

export function createUsersService(repo: UsersRepo) {
    return {
        getUser: async (userId: string): Promise<User> => {
            const user = await repo.findByUserId(userId);
            if (!user) {
                throw new UserNotFoundError(userId);
            }
            return user;
        },
        createUser: async (userId: string): Promise<void> => {
            const user = await repo.findByUserId(userId);
            if (user) {
                throw new UserAlreadyRegisteredError(userId);
            }
            await repo.createUser(userId);
        },
    };
}

export type UsersService = ReturnType<typeof createUsersService>;
