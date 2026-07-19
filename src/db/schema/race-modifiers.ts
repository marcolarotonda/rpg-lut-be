import { relations } from 'drizzle-orm';
import { integer, pgTable, serial } from 'drizzle-orm/pg-core';

import { type Characteristic, characteristics } from './characteristics.js';
import { races } from './races.js';

export const raceModifiers = pgTable('race_modifiers', {
    id: serial().primaryKey(),
    raceId: integer('race_id')
        .notNull()
        .references(() => races.id),
    characteristicId: integer('characteristic_id')
        .references(() => characteristics.id)
        .notNull(),
    modifier: integer('modifier').notNull(),
});

export const raceModifiersRelations = relations(raceModifiers, ({ one }) => ({
    race: one(races, {
        fields: [raceModifiers.raceId],
        references: [races.id],
    }),
    characteristic: one(characteristics, {
        fields: [raceModifiers.characteristicId],
        references: [characteristics.id],
    }),
}));

export type RaceModifier = typeof raceModifiers.$inferSelect & {
    characteristic: Characteristic;
};
