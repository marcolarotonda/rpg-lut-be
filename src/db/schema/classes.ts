import { relations } from 'drizzle-orm';
import { integer, pgTable, varchar } from 'drizzle-orm/pg-core';

import type { Characteristic } from './characteristics.js';
import type { ClassAbility } from './class-abilities.js';
import {
    type ClassClassAbilitiesVerbose,
    classClassAbilities,
} from './class-class-abilities.js';
import {
    type ClassDoubleDiceWithCharacteristic,
    classDoubleDices,
} from './class-double-dices.js';

export const classes = pgTable('classes', {
    id: integer().primaryKey().generatedAlwaysAsIdentity().notNull(),
    name: varchar({ length: 64 }).notNull().unique(),
    healthModifier: integer('health_modifier').notNull(),
    manaModifier: integer('mana_modifier').notNull(),
});

export const classesRelations = relations(classes, ({ many }) => ({
    doubleDices: many(classDoubleDices),
    abilities: many(classClassAbilities),
}));

export type Class = typeof classes.$inferSelect;

export type ClassVerbose = Class & {
    doubleDices: ClassDoubleDiceWithCharacteristic[];
    abilities: ClassClassAbilitiesVerbose[];
};
export type ClassWithDoubleDicesAndAbilities = Class & {
    doubleDices: Characteristic[];
    abilities: ClassAbility[];
};
