import { relations } from 'drizzle-orm';
import { bigint, integer, pgTable, varchar } from 'drizzle-orm/pg-core';

import { type RaceAbility, raceAbilities } from './race-abilities.js';
import {
    type RaceModifierWithCharacteristic,
    raceModifiers,
} from './race-modifiers.js';

export const races = pgTable('races', {
    id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 64 }).notNull().unique(),
    health: integer().notNull(),
    mana: integer().notNull(),
});

export const racesRelations = relations(races, ({ many }) => ({
    abilities: many(raceAbilities),
    modifiers: many(raceModifiers),
}));

export type RaceWithAbilitiesAndModifiers = typeof races.$inferSelect & {
    abilities: RaceAbility[];
    modifiers: RaceModifierWithCharacteristic[];
};

export type RaceWithAbilities = typeof races.$inferSelect & {
    abilities: RaceAbility[];
};
