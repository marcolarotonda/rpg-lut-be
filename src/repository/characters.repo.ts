import type { Db } from '@/db/db.js';
import {
    type Character,
    type CreateCharacter,
    characters,
} from '@/db/schema/characters.js';
import { users } from '@/db/schema/users.js';
import {
    ActiveCharacterNotFoundError,
    CharacterInsertError,
} from '@/errors/characters.errors.js';
import { UserNotFoundError } from '@/errors/users.errors.js';
import type { CharacterUpdateBody } from '@/service/characters.service.js';
import { and, eq } from 'drizzle-orm';

export function createCharactersRepo(db: Db) {
    return {
        checkByCharacterIdAndUserId: async (
            characterId: number,
            userId: string,
        ): Promise<boolean> => {
            const result = await db
                .select()
                .from(characters)
                .innerJoin(users, eq(users.id, characters.userId))
                .where(
                    and(
                        eq(users.userId, userId),
                        eq(characters.id, characterId),
                    ),
                );
            return result.length > 0;
        },
        characterExists: async (
            userId: string,
            name: string,
        ): Promise<boolean> => {
            const [result] = await db
                .select({ id: characters.id })
                .from(characters)
                .innerJoin(users, eq(characters.userId, users.id))
                .where(and(eq(users.userId, userId), eq(characters.name, name)))
                .limit(1);
            return result !== undefined;
        },
        hasActiveCharacter: async (userId: string): Promise<boolean> => {
            const [result] = await db
                .select({ id: characters.id })
                .from(characters)
                .innerJoin(users, eq(characters.userId, users.id))
                .where(
                    and(eq(users.userId, userId), eq(characters.active, true)),
                )
                .limit(1);
            return result !== undefined;
        },
        insert: async (
            input: CreateCharacter,
            tx: Db = db,
        ): Promise<{ characterId: number }> => {
            const user = await tx.query.users.findFirst({
                where: eq(users.userId, input.userId),
            });
            if (!user) {
                throw new UserNotFoundError(input.userId);
            }
            const [character] = await tx
                .insert(characters)
                .values({ ...input, userId: user.id })
                .returning({ characterId: characters.id });
            if (!character) {
                throw new CharacterInsertError(input);
            }
            return character;
        },
        findAllActive: async (): Promise<Character[]> => {
            const activeCharacters = await db.query.characters.findMany({
                with: {
                    user: true,
                    characteristicValues: {
                        with: {
                            characteristic: true,
                        },
                    },
                    class: true,
                    classAbilities: {
                        with: {
                            classAbility: true,
                        },
                    },
                    race: {
                        with: {
                            abilities: true,
                        },
                    },
                    items: true,
                },
                where: and(eq(characters.active, true)),
            });
            return activeCharacters.map((ch) => ({
                id: ch.id,
                name: ch.name,
                armor: ch.armor,
                maxHealth: ch.maxHealth,
                actualHealth: ch.actualHealth,
                maxMana: ch.maxMana,
                actualMana: ch.actualMana,
                gold: ch.gold,
                exp: ch.exp,
                characteristicValues: ch.characteristicValues.map((cv) => ({
                    ...cv,
                    characteristic: cv.characteristic,
                })),
                classAbilities: ch.classAbilities.map((ca) => ca.classAbility),
                race: ch.race,
                class: ch.class,
                items: ch.items,
            }));
        },
        findActiveByUserId: async (userId: string): Promise<Character> => {
            const user = await db.query.users.findFirst({
                where: eq(users.userId, userId),
            });
            if (!user) {
                throw new UserNotFoundError(userId);
            }

            const found = await db.query.characters.findFirst({
                with: {
                    user: true,
                    characteristicValues: {
                        with: {
                            characteristic: true,
                        },
                    },
                    class: true,
                    classAbilities: {
                        with: {
                            classAbility: true,
                        },
                    },
                    race: {
                        with: {
                            abilities: true,
                        },
                    },
                    items: true,
                },
                where: and(
                    eq(characters.userId, user.id),
                    eq(characters.active, true),
                ),
            });
            if (!found) {
                throw new ActiveCharacterNotFoundError(userId);
            }
            return {
                id: found.id,
                name: found.name,
                armor: found.armor,
                maxHealth: found.maxHealth,
                actualHealth: found.actualHealth,
                maxMana: found.maxMana,
                actualMana: found.actualMana,
                gold: found.gold,
                exp: found.exp,
                characteristicValues: found.characteristicValues.map((cv) => ({
                    ...cv,
                    characteristic: cv.characteristic,
                })),
                classAbilities: found.classAbilities.map(
                    (ca) => ca.classAbility,
                ),
                race: found.race,
                class: found.class,
                items: found.items,
            };
        },

        updateCharacter: async (
            characterId: number,
            update: CharacterUpdateBody,
        ): Promise<void> => {
            await db
                .update(characters)
                .set(update)
                .where(eq(characters.id, characterId));
        },

        deactivate: async (characterId: number) => {
            await db
                .update(characters)
                .set({ active: false })
                .where(eq(characters.id, characterId));
        },
    };
}

export type CharactersRepo = ReturnType<typeof createCharactersRepo>;
