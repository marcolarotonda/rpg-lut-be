import { integer, pgTable, text, varchar } from 'drizzle-orm/pg-core';

export const classAbilities = pgTable('class_abilities', {
    id: integer().primaryKey().generatedAlwaysAsIdentity().notNull(),
    name: varchar({ length: 256 }).notNull().unique(),
    tag: varchar({ length: 128 }),
    description: text().notNull(),
});

export type ClassAbility = typeof classAbilities.$inferSelect;
