import { relations } from 'drizzle-orm';
import {
    integer,
    pgTable,
    serial,
    timestamp,
    varchar,
} from 'drizzle-orm/pg-core';

import { characteristicValues } from './characteristic-values.js';
import { classes } from './classes.js';
import { races } from './races.js';
import { users } from './users.js';

export const characters = pgTable('characters', {
    id: serial().primaryKey(),
    userId: integer('user_id')
        .notNull()
        .references(() => users.id),
    name: varchar({ length: 256 }).notNull(),
    armor: integer().notNull().default(2),
    maxHealth: integer('max_health').notNull().default(0),
    actualHealth: integer('actual_health').notNull().default(0),
    maxMana: integer('max_mana').notNull().default(0),
    actualMana: integer('actual_mana').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at')
        .notNull()
        .defaultNow()
        .$onUpdateFn(() => new Date()),
    raceId: integer('race_id')
        .notNull()
        .references(() => races.id),
    classId: integer('class_id')
        .notNull()
        .references(() => classes.id),
});

export const charactersRelations = relations(characters, ({ one, many }) => ({
    race: one(races, {
        fields: [characters.raceId],
        references: [races.id],
    }),
    class: one(classes, {
        fields: [characters.classId],
        references: [classes.id],
    }),
    user: one(users, {
        fields: [characters.userId],
        references: [users.id],
    }),
    characteristicValues: many(characteristicValues),
}));

export type CharactersInsert = Pick<
    typeof characters.$inferInsert,
    'userId' | 'name' | 'raceId' | 'classId'
>;
