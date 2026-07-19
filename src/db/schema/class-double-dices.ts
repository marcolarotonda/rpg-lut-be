import { relations } from 'drizzle-orm';
import { integer, pgTable, serial } from 'drizzle-orm/pg-core';

import { type Characteristic, characteristics } from './characteristics.js';
import { classes } from './classes.js';

export const classDoubleDices = pgTable('class_double_dices', {
    id: serial().primaryKey(),
    classId: integer('class_id')
        .notNull()
        .references(() => classes.id),
    characteristicId: integer('characteristic_id')
        .notNull()
        .references(() => characteristics.id),
});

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

export type ClassDoubleDice = typeof classDoubleDices.$inferSelect & {
    characteristic: Characteristic;
};
