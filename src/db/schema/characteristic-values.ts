import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, unique } from 'drizzle-orm/pg-core';

import { type Characteristic, characteristics } from './characteristics.js';
import { characters } from './characters.js';

export const characteristicValues = pgTable(
    'characteristic_values',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity().notNull(),
        characterId: integer('character_id')
            .notNull()
            .references(() => characters.id),
        characteristicId: integer('characteristic_id')
            .notNull()
            .references(() => characteristics.id),
        modifier: integer().notNull().default(0),
        doubleDice: boolean('double_dice').notNull().default(false),
        merit: boolean().notNull().default(false),
    },
    (table) => [unique().on(table.characterId, table.characteristicId)],
);

export const characteristicValuesRelations = relations(
    characteristicValues,
    ({ one }) => ({
        character: one(characters, {
            fields: [characteristicValues.characterId],
            references: [characters.id],
        }),
        characteristic: one(characteristics, {
            fields: [characteristicValues.characteristicId],
            references: [characteristics.id],
        }),
    }),
);

export type CharacteristicValuesInsert = Pick<
    typeof characteristicValues.$inferInsert,
    'characterId' | 'characteristicId' | 'modifier' | 'doubleDice' | 'merit'
>;

export type CharacteristicValues = typeof characteristicValues.$inferSelect & {
    characteristic: Characteristic;
};
