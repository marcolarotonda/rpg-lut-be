import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, varchar } from 'drizzle-orm/pg-core';

import type { Characteristic } from './characteristics.js';
import type { ClassAbility } from './class-abilities.js';
import { classClassAbilities } from './class-class-abilities.js';
import { classDoubleDices } from './class-double-dices.js';

export const classes = pgTable('classes', {
    id: serial().primaryKey(),
    name: varchar({ length: 64 }).notNull().unique(),
    healthModifier: integer('health_modifier').notNull(),
    manaModifier: integer('mana_modifier').notNull(),
});

export const classesRelations = relations(classes, ({ many }) => ({
    doubleDices: many(classDoubleDices),
    abilities: many(classClassAbilities),
}));

export type Class = typeof classes.$inferSelect & {
    doubleDices: Characteristic[];
    abilities: ClassAbility[];
};
