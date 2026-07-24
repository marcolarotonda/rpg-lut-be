import { relations } from 'drizzle-orm';
import { integer, pgTable, unique } from 'drizzle-orm/pg-core';

import { type ClassAbility, classAbilities } from './class-abilities.js';
import { classes } from './classes.js';

export const classClassAbilities = pgTable(
    'class_class_abilities',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity().notNull(),
        classId: integer('class_id').notNull(),
        classAbilitiesId: integer('class_abilities_id').notNull(),
    },
    (table) => [unique().on(table.classId, table.classAbilitiesId)],
);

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

export type ClassClassAbilitiesVerbose = ClassClassAbilities & {
    ability: ClassAbility;
};
