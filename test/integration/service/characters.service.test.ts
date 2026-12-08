import type { Db } from '@/db/db.js';
import {
    characterClassAbilities,
    characteristicValues,
    characters,
    classAbilities,
    classDoubleDices,
    classes,
    items,
    raceModifiers,
    races,
    users,
} from '@/db/index.js';
import { CharacteristicsNotInitializedError } from '@/errors/characteristics.errors.js';
import {
    ActiveCharacterExistsError,
    ActiveCharacterNotFoundError,
    CharacterAlreadyExistsError,
} from '@/errors/characters.errors.js';
import { ClassNotFoundError } from '@/errors/classes-errors.js';
import { RaceNotFoundError } from '@/errors/races.errors.js';
import { UserNotFoundError } from '@/errors/users.errors.js';
import { createCharacteristicValuesRepo } from '@/repository/characteristic-values.repo.js';
import {
    type CharacteristicsRepo,
    createCharacteristicsRepo,
} from '@/repository/characteristics-repo.js';
import { createCharactersRepo } from '@/repository/characters.repo.js';
import { createClassesRepo } from '@/repository/classes.repo.js';
import { createRacesRepo } from '@/repository/races.repo.js';
import {
    type CharactersService,
    createCharactersService,
} from '@/service/characters.service.js';
import { createDiceService } from '@/service/dice.service.js';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { and, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import {
    afterAll,
    afterEach,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    closePool,
    createPgContainer,
    migrateTestSchema,
    seed,
    stopContainer,
    truncateSchema,
} from '../utils/container.db.js';

let container: StartedPostgreSqlContainer;
let db: Db;
let pool: Pool;
let charactersService: CharactersService;
let characteristicsRepo: CharacteristicsRepo;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await migrateTestSchema(db);

    characteristicsRepo = createCharacteristicsRepo(db);
    charactersService = createCharactersService(
        db,
        createCharactersRepo(db),
        createRacesRepo(db),
        createClassesRepo(db),
        characteristicsRepo,
        createCharacteristicValuesRepo(db),
        createDiceService(),
    );
});

afterAll(async () => {
    await closePool(pool);
    await stopContainer(container);
});

beforeEach(async () => {
    await seed(db);
});

afterEach(async () => {
    await truncateSchema(db);
});

describe('createCharacter', () => {
    it('successful creation without race and class specifications', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });

        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const [character] = await db
            .select()
            .from(characters)
            .where(
                and(
                    eq(characters.name, 'my-character'),
                    eq(characters.userId, user!.id),
                ),
            )
            .limit(1);
        expect(character).toMatchObject({
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
            maxHealth: 11,
            actualHealth: 11,
            maxMana: 0,
            actualMana: 0,
            gold: 70,
            active: true,
            armor: 2,
        });
    });
    it('successful with race and class specifications', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'dwarf', health: 8, mana: 0 })
            .returning({ id: races.id });

        const characteristics = await characteristicsRepo.findAll();
        await db.insert(raceModifiers).values([
            {
                raceId: race!.id,
                characteristicId: characteristics.find(
                    (c) => c.name === 'Agilità',
                )!.id,
                modifier: -1,
            },
            {
                raceId: race!.id,
                characteristicId: characteristics.find(
                    (c) => c.name === 'Forza',
                )!.id,
                modifier: 1,
            },
            {
                raceId: race!.id,
                characteristicId: characteristics.find(
                    (c) => c.name === 'Coraggio',
                )!.id,
                modifier: +1,
            },
            {
                raceId: race!.id,
                characteristicId: characteristics.find(
                    (c) => c.name === 'Manualità',
                )!.id,
                modifier: 1,
            },
        ]);
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        await db.insert(classDoubleDices).values([
            {
                classId: cls!.id,
                characteristicId: characteristics.find(
                    (c) => c.name === 'Agilità',
                )!.id,
            },
            {
                classId: cls!.id,
                characteristicId: characteristics.find(
                    (c) => c.name === 'Forza',
                )!.id,
            },
            {
                classId: cls!.id,
                characteristicId: characteristics.find(
                    (c) => c.name === 'Coraggio',
                )!.id,
            },
        ]);

        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const [character] = await db
            .select()
            .from(characters)
            .where(
                and(
                    eq(characters.name, 'my-character'),
                    eq(characters.userId, user!.id),
                ),
            )
            .limit(1);
        expect(character).toMatchObject({
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
            maxHealth: 11,
            actualHealth: 11,
            maxMana: 0,
            actualMana: 0,
            gold: 70,
            active: true,
            armor: 2,
        });

        const values = await db.query.characteristicValues.findMany({
            with: { characteristic: true },
            where: eq(characteristicValues.characterId, character!.id),
        });
        const dicesByCharacteristicName = Object.fromEntries(
            values.map((v) => [v.characteristic.name, v.dices]),
        );
        expect(dicesByCharacteristicName).toEqual({
            Agilità: 2,
            Forza: 2,
            Coraggio: 2,
            Intelligenza: 1,
            Magia: 1,
            Manualità: 1,
            Percezione: 1,
            Socialità: 1,
        });
    });
    it('throw CharacterAlreadyExistsError', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });

        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });
        // no longer active: the name check, not the active one, rejects the second
        await db
            .update(characters)
            .set({ active: false })
            .where(eq(characters.userId, user!.id));
        await expect(
            charactersService.createCharacter({
                userId: user!.userId,
                name: 'my-character',
                raceId: race!.id,
                classId: cls!.id,
            }),
        ).rejects.toThrow(CharacterAlreadyExistsError);
    });
    it('throw ActiveCharacterExistsError', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });

        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'first',
            raceId: race!.id,
            classId: cls!.id,
        });
        await expect(
            charactersService.createCharacter({
                userId: user!.userId,
                name: 'second',
                raceId: race!.id,
                classId: cls!.id,
            }),
        ).rejects.toThrow(ActiveCharacterExistsError);
    });
    it('allows a new character once the active one is deactivated', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });

        for (const name of ['first', 'second', 'third']) {
            await charactersService.createCharacter({
                userId: user!.userId,
                name,
                raceId: race!.id,
                classId: cls!.id,
            });
            await db
                .update(characters)
                .set({ active: false })
                .where(eq(characters.userId, user!.id));
        }
        const rows = await db
            .select({ id: characters.id })
            .from(characters)
            .where(eq(characters.userId, user!.id));
        expect(rows).toHaveLength(3);
    });
    it('throw RaceNotFoundError', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });

        const nonExistentRaceId = 999;
        await expect(
            charactersService.createCharacter({
                userId: user!.userId,
                name: 'my-character',
                raceId: nonExistentRaceId,
                classId: cls!.id,
            }),
        ).rejects.toThrow(RaceNotFoundError);
    });
    it('throw ClassNotFoundError', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });

        const nonExistentClassId = 999;
        await expect(
            charactersService.createCharacter({
                userId: user!.userId,
                name: 'my-character',
                raceId: race!.id,
                classId: nonExistentClassId,
            }),
        ).rejects.toThrow(ClassNotFoundError);
    });
    it('throw CharacteristicsNotInitializedError', async () => {
        await truncateSchema(db);
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });

        await expect(
            charactersService.createCharacter({
                userId: user!.userId,
                name: 'my-character',
                raceId: race!.id,
                classId: cls!.id,
            }),
        ).rejects.toThrow(CharacteristicsNotInitializedError);
    });
    it('throw UserNotFoundError', async () => {
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });

        const nonExistentUserId = randomUUID();
        await expect(
            charactersService.createCharacter({
                userId: nonExistentUserId,
                name: 'my-character',
                raceId: race!.id,
                classId: cls!.id,
            }),
        ).rejects.toThrow(UserNotFoundError);
    });
});

describe('findActiveByUserId', () => {
    it('successful', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        const [ability] = await db
            .insert(classAbilities)
            .values([
                {
                    name: 'my-ability',
                    description: 'my-description',
                },
            ])
            .returning();
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });
        const ch = await charactersService.findActiveByUserId(user!.userId); //fetch only to have characterId
        await db.insert(characterClassAbilities).values([
            {
                characterId: ch.id,
                classAbilityId: ability!.id,
            },
        ]);

        const insertedItems = await db
            .insert(items)
            .values([
                {
                    name: 'sword',
                    description: 'a rusty sword',
                    value: 100,
                    characterId: ch.id,
                },
            ])
            .returning();

        const character = await charactersService.findActiveByUserId(
            user!.userId,
        );

        const values = await db.query.characteristicValues.findMany({
            with: {
                characteristic: true,
            },
            where: eq(characteristicValues.characterId, character.id),
        });

        expect(character).toMatchObject({
            name: 'my-character',
            armor: 2,
            maxHealth: 11,
            actualHealth: 11,
            maxMana: 0,
            actualMana: 0,
            gold: 70,
            characteristicValues: values,
            classAbilities: [ability],
            race: race,
            class: cls,
            items: insertedItems,
        });
    });
    it('throw UserNotFoundError', async () => {
        const nonExistentUserId = randomUUID();
        await expect(
            charactersService.findActiveByUserId(nonExistentUserId),
        ).rejects.toThrow(UserNotFoundError);
    });
    it('throw ActiveCharacterNotFoundError', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        await expect(
            charactersService.findActiveByUserId(user!.userId),
        ).rejects.toThrow(ActiveCharacterNotFoundError);
    });
});

describe('updateCharacter', () => {
    it('fail on empty update', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const character = await charactersService.findActiveByUserId(
            user!.userId,
        );

        await expect(
            charactersService.updateCharacter(character!.id, {}),
        ).rejects.toThrow(new Error('No values to set'));
    });
    it('success on updating name', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const beforeUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(beforeUpdate.name).toEqual('my-character');

        await charactersService.updateCharacter(beforeUpdate.id, {
            name: 'new-name',
        });
        const afterUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(afterUpdate.name).toEqual('new-name');
    });
    it('success on updating armor', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const beforeUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(beforeUpdate.armor).toEqual(2);

        await charactersService.updateCharacter(beforeUpdate.id, { armor: 5 });
        const afterUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(afterUpdate.armor).toEqual(5);
    });
    it('success on updating actualHealth', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const beforeUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(beforeUpdate.actualHealth).toEqual(11);

        await charactersService.updateCharacter(beforeUpdate.id, {
            actualHealth: 15,
        });
        const afterUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(afterUpdate.actualHealth).toEqual(15);
    });
    it('success on updating maxHealth', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const beforeUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(beforeUpdate.maxHealth).toEqual(11);

        await charactersService.updateCharacter(beforeUpdate.id, {
            maxHealth: 21,
        });
        const afterUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(afterUpdate.maxHealth).toEqual(21);
    });
    it('success on updating actualMana', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const beforeUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(beforeUpdate.actualMana).toEqual(0);

        await charactersService.updateCharacter(beforeUpdate.id, {
            actualMana: 2,
        });
        const afterUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(afterUpdate.actualMana).toEqual(2);
    });
    it('success on updating maxMana', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const beforeUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(beforeUpdate.maxMana).toEqual(0);

        await charactersService.updateCharacter(beforeUpdate.id, {
            maxMana: 4,
        });
        const afterUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(afterUpdate.maxMana).toEqual(4);
    });
    it('success on updating exp', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const beforeUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(beforeUpdate.exp).toEqual(0);

        await charactersService.updateCharacter(beforeUpdate.id, { exp: 3 });
        const afterUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(afterUpdate.exp).toEqual(3);
    });
    it('success on updating gold', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const beforeUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(beforeUpdate.gold).toEqual(70);

        await charactersService.updateCharacter(beforeUpdate.id, { gold: 76 });
        const afterUpdate = await charactersService.findActiveByUserId(
            user!.userId,
        );
        expect(afterUpdate.gold).toEqual(76);
    });
});

describe('deactivateCharacter', () => {
    it('success', async () => {
        const [user] = await db
            .insert(users)
            .values({ userId: randomUUID() })
            .returning({ id: users.id, userId: users.userId });
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await charactersService.createCharacter({
            userId: user!.userId,
            name: 'my-character',
            raceId: race!.id,
            classId: cls!.id,
        });

        const beforeDeactivate = await charactersService.findActiveByUserId(
            user!.userId,
        );

        await charactersService.deactivateCharacter(beforeDeactivate.id);

        const [character] = await db
            .select()
            .from(characters)
            .where(eq(characters.id, beforeDeactivate.id))
            .limit(1);
        expect(character).toMatchObject({ active: false });
        await expect(
            charactersService.findActiveByUserId(user!.userId),
        ).rejects.toThrow(ActiveCharacterNotFoundError);
    });
});
