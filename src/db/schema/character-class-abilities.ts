import { relations } from 'drizzle-orm';
import { bigint, pgTable, unique } from 'drizzle-orm/pg-core';

import { characters } from './characters.js';
import { classAbilities } from './class-abilities.js';

export const characterClassAbilities = pgTable(
    'character_class_abilities',
    {
        id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
        characterId: bigint('character_id', { mode: 'number' })
            .notNull()
            .references(() => characters.id, { onDelete: 'cascade' }),
        classAbilityId: bigint('class_ability_id', { mode: 'number' })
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
