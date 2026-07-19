import { pgTable, serial, timestamp, uuid } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
    id: serial().primaryKey(),
    userId: uuid('user_id').notNull().unique(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at')
        .notNull()
        .defaultNow()
        .$onUpdateFn(() => new Date()),
});

export type User = typeof users.$inferSelect;
