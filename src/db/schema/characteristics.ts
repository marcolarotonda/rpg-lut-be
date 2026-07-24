import { integer, pgTable, varchar } from 'drizzle-orm/pg-core';

export const characteristics = pgTable('characteristics', {
    id: integer().primaryKey().generatedAlwaysAsIdentity().notNull(),
    name: varchar({ length: 32 }).notNull().unique(),
    order: integer().notNull().unique(),
});

export type Characteristic = typeof characteristics.$inferSelect;
