// Invented demo data for local development (see src/db/init.ts): rules data plus the
// game users of the demo accounts and a ready-made character for the player.
// Names and descriptions are original, not taken from the rulebook.
//
// This file inserts the data defined in the other files of this folder.
import type { Db } from '@/db/db.js';
import {
    characterClassAbilities,
    characteristicValues,
    characteristics,
    characters,
    classAbilities,
    classClassAbilities,
    classDoubleDices,
    classes,
    items,
    raceAbilities,
    raceModifiers,
    races,
    roles,
    userRoles,
    users,
} from '@/db/index.js';

import {
    DEMO_CHARACTER,
    DEMO_MASTER_USER_ID,
    DEMO_PLAYER_USER_ID,
} from './character.js';
import { CHARACTERISTICS, CLASSES, RACES } from './rules.js';
import type { CharacteristicName } from './rules.js';

function find<T extends { name: string }>(list: T[], name: string): T {
    const item = list.find((i) => i.name === name);
    if (!item) {
        throw new Error(`demo data: "${name}" not found`);
    }
    return item;
}

export async function seedDemoData(db: Db): Promise<void> {
    await db.transaction(async (tx) => {
        // game users: the master and the player of the demo accounts
        const [masterRole, playerRole] = await tx
            .insert(roles)
            .values([{ name: 'master' }, { name: 'player' }])
            .returning();
        const [master, player] = await tx
            .insert(users)
            .values([
                { userId: DEMO_MASTER_USER_ID },
                { userId: DEMO_PLAYER_USER_ID },
            ])
            .returning();
        await tx.insert(userRoles).values([
            { userId: master!.id, roleId: masterRole!.id },
            { userId: player!.id, roleId: playerRole!.id },
        ]);

        // rules data
        const characteristicRows = await tx
            .insert(characteristics)
            .values(CHARACTERISTICS.map((name, order) => ({ name, order })))
            .returning();
        const characteristicId = (name: CharacteristicName) =>
            characteristicRows.find((c) => c.name === name)!.id;

        const raceRows = [];
        for (const race of RACES) {
            const [row] = await tx
                .insert(races)
                .values({
                    name: race.name,
                    health: race.health,
                    mana: race.mana,
                })
                .returning();
            raceRows.push(row!);
            await tx.insert(raceModifiers).values(
                Object.entries(race.modifiers).map(([name, modifier]) => ({
                    raceId: row!.id,
                    characteristicId: characteristicId(
                        name as CharacteristicName,
                    ),
                    modifier,
                })),
            );
            await tx
                .insert(raceAbilities)
                .values(race.abilities.map((a) => ({ ...a, raceId: row!.id })));
        }

        const classRows = [];
        const abilityRows: (typeof classAbilities.$inferSelect)[] = [];
        for (const cls of CLASSES) {
            const [row] = await tx
                .insert(classes)
                .values({
                    name: cls.name,
                    healthModifier: cls.healthModifier,
                    manaModifier: cls.manaModifier,
                })
                .returning();
            classRows.push(row!);
            await tx.insert(classDoubleDices).values(
                cls.doubleDices.map((name) => ({
                    classId: row!.id,
                    characteristicId: characteristicId(name),
                })),
            );
            const abilities = await tx
                .insert(classAbilities)
                .values(cls.abilities)
                .returning();
            abilityRows.push(...abilities);
            await tx.insert(classClassAbilities).values(
                abilities.map((a) => ({
                    classId: row!.id,
                    classAbilityId: a.id,
                })),
            );
        }

        // the player's character
        const race = find(RACES, DEMO_CHARACTER.race);
        const cls = find(CLASSES, DEMO_CHARACTER.class);
        const maxHealth = race.health + cls.healthModifier;
        const maxMana = race.mana + cls.manaModifier;
        const [character] = await tx
            .insert(characters)
            .values({
                userId: player!.id,
                name: DEMO_CHARACTER.name,
                raceId: find(raceRows, race.name).id,
                classId: find(classRows, cls.name).id,
                maxHealth,
                actualHealth: maxHealth - DEMO_CHARACTER.healthLost,
                maxMana,
                actualMana: maxMana - DEMO_CHARACTER.manaSpent,
                gold: DEMO_CHARACTER.gold,
                exp: DEMO_CHARACTER.exp,
            })
            .returning();
        await tx.insert(characteristicValues).values(
            CHARACTERISTICS.map((name) => ({
                characterId: character!.id,
                characteristicId: characteristicId(name),
                modifier: race.modifiers[name] ?? 0,
                dices: cls.doubleDices.includes(name) ? 2 : 1,
                merit: name === DEMO_CHARACTER.merit,
            })),
        );
        await tx.insert(characterClassAbilities).values(
            DEMO_CHARACTER.classAbilities.map((name) => ({
                characterId: character!.id,
                classAbilityId: find(abilityRows, name).id,
            })),
        );
        await tx.insert(items).values(
            DEMO_CHARACTER.items.map((item) => ({
                ...item,
                characterId: character!.id,
            })),
        );
    });
    console.log('Demo data: rules, game users and a character for the player');
}
