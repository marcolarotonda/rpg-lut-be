import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, varchar } from 'drizzle-orm/pg-core';

import { races } from './races.js';

export const raceAbilities = pgTable('race_abilities', {
    id: serial().primaryKey(),
    raceId: integer('race_id')
        .notNull()
        .references(() => races.id),
    name: varchar({ length: 256 }).notNull(),
    description: text().notNull(),
});

export const raceAbilitiesRelations = relations(raceAbilities, ({ one }) => ({
    race: one(races, {
        fields: [raceAbilities.raceId],
        references: [races.id],
    }),
}));

export type RaceAbility = typeof raceAbilities.$inferSelect;
