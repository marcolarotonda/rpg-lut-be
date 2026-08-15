import { relations } from 'drizzle-orm';
import { integer, pgTable, text, unique, varchar } from 'drizzle-orm/pg-core';

import { characters } from './characters.js';

export const items = pgTable(
    'items',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity().notNull(),
        characterId: integer('character_id')
            .notNull()
            .references(() => characters.id),
        name: varchar({ length: 256 }).notNull(),
        description: text(),
        quantity: integer().notNull().default(1),
        value: integer(),
    },
    (table) => [unique().on(table.characterId, table.name)],
);

export const itemsRelations = relations(items, ({ one }) => ({
    character: one(characters, {
        fields: [items.characterId],
        references: [characters.id],
    }),
}));

export type ItemsInsert = typeof items.$inferInsert;

export type Item = typeof items.$inferSelect;

export type ItemUpdate = Partial<Item> & Pick<Item, 'id'>;
