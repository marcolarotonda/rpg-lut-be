import { bigint, pgTable, text, varchar } from 'drizzle-orm/pg-core';

export const classAbilities = pgTable('class_abilities', {
    id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 256 }).notNull().unique(),
    tag: varchar({ length: 128 }),
    description: text().notNull(),
});

export type ClassAbility = typeof classAbilities.$inferSelect;
