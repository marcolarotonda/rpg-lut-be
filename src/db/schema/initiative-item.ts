import { bigint, integer, pgTable, varchar } from 'drizzle-orm/pg-core';

export const initiativeItem = pgTable('initiative', {
    id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    combatant: varchar({ length: 64 }).notNull(),
    value: integer().notNull(),
    order: integer().notNull(),
});

export type InitiativeItem = typeof initiativeItem.$inferSelect;
export type InitiativeItemInsert = typeof initiativeItem.$inferInsert;
