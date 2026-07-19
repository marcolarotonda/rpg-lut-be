import { integer, pgTable, serial, varchar } from 'drizzle-orm/pg-core';

export const characteristics = pgTable('characteristics', {
    id: serial().primaryKey(),
    name: varchar({ length: 32 }).notNull().unique(),
    order: integer().notNull().unique(),
});

export type Characteristic = typeof characteristics.$inferSelect;
