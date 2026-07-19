import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, varchar } from 'drizzle-orm/pg-core';

import { type RaceAbility, raceAbilities } from './race-abilities.js';
import { type RaceModifier, raceModifiers } from './race-modifiers.js';

export const races = pgTable('races', {
    id: serial().primaryKey(),
    name: varchar({ length: 64 }).notNull().unique(),
    health: integer().notNull(),
    mana: integer().notNull(),
});

export const racesRelations = relations(races, ({ many }) => ({
    abilities: many(raceAbilities),
    modifiers: many(raceModifiers),
}));

export type Race = typeof races.$inferSelect & {
    abilities: RaceAbility[];
    modifiers: RaceModifier[];
};
