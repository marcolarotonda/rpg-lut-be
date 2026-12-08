import { relations } from 'drizzle-orm';
import { bigint, pgTable, unique } from 'drizzle-orm/pg-core';

import { type Characteristic, characteristics } from './characteristics.js';
import { classes } from './classes.js';

export const classDoubleDices = pgTable(
    'class_double_dices',
    {
        id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
        classId: bigint('class_id', { mode: 'number' })
            .notNull()
            .references(() => classes.id),
        characteristicId: bigint('characteristic_id', { mode: 'number' })
            .notNull()
            .references(() => characteristics.id),
    },
    (table) => [unique().on(table.classId, table.characteristicId)],
);

export const classDoubleDicesRelations = relations(
    classDoubleDices,
    ({ one }) => ({
        characteristic: one(characteristics, {
            fields: [classDoubleDices.characteristicId],
            references: [characteristics.id],
        }),
        class: one(classes, {
            fields: [classDoubleDices.classId],
            references: [classes.id],
        }),
    }),
);

export type ClassDoubleDices = typeof classDoubleDices.$inferSelect;
export type ClassDoubleDiceWithCharacteristic = ClassDoubleDices & {
    characteristic: Characteristic;
};
