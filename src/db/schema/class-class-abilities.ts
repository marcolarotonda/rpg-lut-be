import { relations } from 'drizzle-orm';
import { integer, pgTable, serial } from 'drizzle-orm/pg-core';

import { classAbilities } from './class-abilities.js';
import { classes } from './classes.js';

export const classClassAbilities = pgTable('class_class_abilities', {
    id: serial().primaryKey(),
    classId: integer('class_id').notNull(),
    classAbilitiesId: integer('class_abilities_id').notNull(),
});

export const classClassAbilitiesRelations = relations(
    classClassAbilities,
    ({ one }) => ({
        ability: one(classAbilities, {
            fields: [classClassAbilities.classAbilitiesId],
            references: [classAbilities.id],
        }),
        class: one(classes, {
            fields: [classClassAbilities.classId],
            references: [classes.id],
        }),
    }),
);

export type ClassClassAbilities = typeof classClassAbilities.$inferSelect;
