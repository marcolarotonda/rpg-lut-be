import { relations } from 'drizzle-orm';
import { bigint, pgTable, unique } from 'drizzle-orm/pg-core';

import { type ClassAbility, classAbilities } from './class-abilities.js';
import { classes } from './classes.js';

export const classClassAbilities = pgTable(
    'class_class_abilities',
    {
        id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
        classId: bigint('class_id', { mode: 'number' })
            .notNull()
            .references(() => classes.id),
        classAbilityId: bigint('class_ability_id', { mode: 'number' })
            .notNull()
            .references(() => classAbilities.id),
    },
    (table) => [unique().on(table.classId, table.classAbilityId)],
);

export const classClassAbilitiesRelations = relations(
    classClassAbilities,
    ({ one }) => ({
        ability: one(classAbilities, {
            fields: [classClassAbilities.classAbilityId],
            references: [classAbilities.id],
        }),
        class: one(classes, {
            fields: [classClassAbilities.classId],
            references: [classes.id],
        }),
    }),
);

export type ClassClassAbility = typeof classClassAbilities.$inferSelect;

export type ClassClassAbilitiesVerbose = ClassClassAbility & {
    ability: ClassAbility;
};
