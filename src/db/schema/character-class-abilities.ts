import { relations } from 'drizzle-orm';
import { integer, pgTable, unique } from 'drizzle-orm/pg-core';

import { characters } from './characters.js';
import { classAbilities } from './class-abilities.js';

export const characterClassAbilities = pgTable(
    'character_class_abilities',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity().notNull(),
        characterId: integer('character_id')
            .notNull()
            .references(() => characters.id),
        classAbilityId: integer('class_ability_id')
            .notNull()
            .references(() => classAbilities.id),
    },
    (table) => [unique().on(table.characterId, table.classAbilityId)],
);

export const characterClassAbilitiesRelations = relations(
    characterClassAbilities,
    ({ one }) => ({
        character: one(characters, {
            fields: [characterClassAbilities.characterId],
            references: [characters.id],
        }),
        classAbility: one(classAbilities, {
            fields: [characterClassAbilities.classAbilityId],
            references: [classAbilities.id],
        }),
    }),
);
