import type { Db } from '@/db/db.js';
import { schema } from '@/db/schema.js';
import type { User } from '@/db/schema/users.js';
import { UserInsertError } from '@/errors/users.errors.js';
import { eq } from 'drizzle-orm';

export function createUsersRepo(db: Db) {
    return {
        createUser: async (userId: string): Promise<void> => {
            const [newUserId] = await db
                .insert(schema.users)
                .values({ userId: userId })
                .returning({ userId: schema.users.userId });
            if (!newUserId) {
                throw new UserInsertError(userId);
            }
        },
        findByUserId: async (userId: string): Promise<User | undefined> => {
            return await db.query.users.findFirst({
                where: (users) => eq(users.userId, userId),
            });
        },
    };
}

export type UsersRepo = ReturnType<typeof createUsersRepo>;
