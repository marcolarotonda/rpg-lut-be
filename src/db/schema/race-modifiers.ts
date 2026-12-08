import { relations } from 'drizzle-orm';
import { bigint, integer, pgTable, unique } from 'drizzle-orm/pg-core';

import { type Characteristic, characteristics } from './characteristics.js';
import { races } from './races.js';

export const raceModifiers = pgTable(
    'race_modifiers',
    {
        id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
        raceId: bigint('race_id', { mode: 'number' })
            .notNull()
            .references(() => races.id),
        characteristicId: bigint('characteristic_id', { mode: 'number' })
            .references(() => characteristics.id)
            .notNull(),
        modifier: integer('modifier').notNull(),
    },
    (table) => [unique().on(table.raceId, table.characteristicId)],
);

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

export type RaceModifier = typeof raceModifiers.$inferSelect;
export type RaceModifierWithCharacteristic = RaceModifier & {
    characteristic: Characteristic;
};
