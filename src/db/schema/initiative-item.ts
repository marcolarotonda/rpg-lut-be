import { integer, pgTable, varchar } from 'drizzle-orm/pg-core';

export const initiativeItem = pgTable('initiative', {
    id: integer().primaryKey().generatedAlwaysAsIdentity().notNull(),
    combatant: varchar({ length: 64 }).notNull(),
    value: integer().notNull(),
    order: integer().notNull(),
});

export type InitiativeItem = typeof initiativeItem.$inferSelect;
export type InitiativeItemInsert = typeof initiativeItem.$inferInsert;
