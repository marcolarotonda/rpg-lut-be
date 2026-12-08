import { relations } from 'drizzle-orm';
import {
    bigint,
    boolean,
    integer,
    pgTable,
    timestamp,
    unique,
    varchar,
} from 'drizzle-orm/pg-core';

import { characterClassAbilities } from './character-class-abilities.js';
import {
    type CharacteristicValues,
    characteristicValues,
} from './characteristic-values.js';
import type { ClassAbility } from './class-abilities.js';
import { type Class, classes } from './classes.js';
import { type Item, items } from './items.js';
import { type RaceWithAbilities, races } from './races.js';
import { users } from './users.js';

export const characters = pgTable(
    'characters',
    {
        id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
        userId: bigint('user_id', { mode: 'number' })
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        name: varchar({ length: 256 }).notNull(),
        armor: integer().notNull().default(2),
        maxHealth: integer('max_health').notNull().default(0),
        actualHealth: integer('actual_health').notNull().default(0),
        maxMana: integer('max_mana').notNull().default(0),
        actualMana: integer('actual_mana').notNull().default(0),
        gold: integer().notNull().default(0),
        exp: integer().notNull().default(0),
        active: boolean().notNull().default(true),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at')
            .notNull()
            .defaultNow()
            .$onUpdateFn(() => new Date()),
        raceId: bigint('race_id', { mode: 'number' })
            .notNull()
            .references(() => races.id),
        classId: bigint('class_id', { mode: 'number' })
            .notNull()
            .references(() => classes.id),
    },
    (table) => [unique().on(table.userId, table.name)],
);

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
    classAbilities: many(characterClassAbilities),
    items: many(items),
}));

export type CreateCharacter = Pick<
    typeof characters.$inferInsert,
    | 'name'
    | 'maxHealth'
    | 'actualHealth'
    | 'maxMana'
    | 'actualMana'
    | 'raceId'
    | 'classId'
> & { userId: string };

export type Character = Omit<
    typeof characters.$inferSelect & {
        race: RaceWithAbilities;
    } & {
        class: Class;
    } & {
        characteristicValues: CharacteristicValues[];
    } & {
        classAbilities: ClassAbility[];
    } & {
        items: Item[];
    },
    'userId' | 'raceId' | 'classId' | 'createdAt' | 'updatedAt' | 'active'
>;
