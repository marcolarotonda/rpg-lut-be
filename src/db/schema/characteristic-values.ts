import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial } from 'drizzle-orm/pg-core';

import { characteristics } from './characteristics.js';
import { characters } from './characters.js';

export const characteristicValues = pgTable('characteristic_values', {
    id: serial().primaryKey(),
    characterId: integer('character_id')
        .notNull()
        .references(() => characters.id),
    characteristicId: integer('characteristic_id')
        .notNull()
        .references(() => characteristics.id),
    modifier: integer().notNull().default(0),
    doubleDice: boolean('double_dice').notNull().default(false),
    merit: boolean().notNull().default(false),
});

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
