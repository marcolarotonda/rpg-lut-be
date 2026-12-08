import { relations, sql } from 'drizzle-orm';
import {
    bigint,
    boolean,
    check,
    integer,
    pgTable,
    unique,
} from 'drizzle-orm/pg-core';

import { type Characteristic, characteristics } from './characteristics.js';
import { characters } from './characters.js';

export const characteristicValues = pgTable(
    'characteristic_values',
    {
        id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
        characterId: bigint('character_id', { mode: 'number' })
            .notNull()
            .references(() => characters.id, { onDelete: 'cascade' }),
        characteristicId: bigint('characteristic_id', { mode: 'number' })
            .notNull()
            .references(() => characteristics.id),
        modifier: integer().notNull().default(0),
        dices: integer().notNull().default(1),
        merit: boolean().notNull().default(false),
    },
    (table) => [
        unique().on(table.characterId, table.characteristicId),
        check('characteristic_values_dices_check', sql`${table.dices} >= 1`),
    ],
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
    'characterId' | 'characteristicId' | 'modifier' | 'dices' | 'merit'
>;

export type CharacteristicValues = typeof characteristicValues.$inferSelect & {
    characteristic: Characteristic;
};
