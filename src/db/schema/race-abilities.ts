import { relations } from 'drizzle-orm';
import { bigint, pgTable, text, unique, varchar } from 'drizzle-orm/pg-core';

import { races } from './races.js';

export const raceAbilities = pgTable(
    'race_abilities',
    {
        id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
        raceId: bigint('race_id', { mode: 'number' })
            .notNull()
            .references(() => races.id),
        name: varchar({ length: 256 }).notNull(),
        description: text().notNull(),
    },
    (table) => [unique().on(table.raceId, table.name)],
);

export const raceAbilitiesRelations = relations(raceAbilities, ({ one }) => ({
    race: one(races, {
        fields: [raceAbilities.raceId],
        references: [races.id],
    }),
}));

export type RaceAbility = typeof raceAbilities.$inferSelect;
