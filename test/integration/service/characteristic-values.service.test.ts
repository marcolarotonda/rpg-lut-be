import type { Db } from '@/db/db.js';
import {
    characteristicValues,
    characters,
    classes,
    races,
    users,
} from '@/db/index.js';
import { ActiveCharacterNotFoundError } from '@/errors/characters.errors.js';
import { UserNotFoundError } from '@/errors/users.errors.js';
import {
    type CharacteristicValuesRepo,
    createCharacteristicValuesRepo,
} from '@/repository/characteristic-values.repo.js';
import { createCharacteristicsRepo } from '@/repository/characteristics-repo.js';
import {
    type CharactersRepo,
    createCharactersRepo,
} from '@/repository/characters.repo.js';
import { createClassesRepo } from '@/repository/classes.repo.js';
import { createRacesRepo } from '@/repository/races.repo.js';
import {
    type CharacteristicValuesService,
    createCharacteristicValuesService,
} from '@/service/characteristic-values.service.js';
import {
    type CharactersService,
    createCharactersService,
} from '@/service/characters.service.js';
import { createDiceService } from '@/service/dice.service.js';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { randomUUID } from 'crypto';
import { and, eq } from 'drizzle-orm';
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
let characteristicValuesService: CharacteristicValuesService;
let characteristicValuesRepo: CharacteristicValuesRepo;
let charactersRepo: CharactersRepo;
let charactersService: CharactersService;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await migrateTestSchema(db);

    characteristicValuesRepo = createCharacteristicValuesRepo(db);
    charactersRepo = createCharactersRepo(db);

    characteristicValuesService = createCharacteristicValuesService(
        charactersRepo,
        characteristicValuesRepo,
    );
    charactersService = createCharactersService(
        db,
        charactersRepo,
        createRacesRepo(db),
        createClassesRepo(db),
        createCharacteristicsRepo(db),
        characteristicValuesRepo,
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

describe('updateValue', () => {
    it('successfull when updating with positive modifier', async () => {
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

        await characteristicValuesService.updateValue(user!.userId, 1, {
            modifier: 50,
        });

        const [value] = await db
            .select()
            .from(characteristicValues)
            .where(
                and(
                    eq(characteristicValues.characterId, character!.id),
                    eq(characteristicValues.characteristicId, 1),
                ),
            )
            .limit(1);
        expect(value!.modifier).toBe(50);
    });
    it('successfull when updating with negative modifier', async () => {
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

        await characteristicValuesService.updateValue(user!.userId, 1, {
            modifier: -23,
        });

        const [value] = await db
            .select()
            .from(characteristicValues)
            .where(
                and(
                    eq(characteristicValues.characterId, character!.id),
                    eq(characteristicValues.characteristicId, 1),
                ),
            )
            .limit(1);
        expect(value!.modifier).toBe(-23);
    });
    it('successfull when updating dices', async () => {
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

        await characteristicValuesService.updateValue(user!.userId, 1, {
            dices: 4,
        });

        const [value] = await db
            .select()
            .from(characteristicValues)
            .where(
                and(
                    eq(characteristicValues.characterId, character!.id),
                    eq(characteristicValues.characteristicId, 1),
                ),
            )
            .limit(1);
        expect(value!.dices).toBe(4);
    });
    it('successfull when updating merit', async () => {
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

        const [beforeUpdate] = await db
            .select()
            .from(characteristicValues)
            .where(
                and(
                    eq(characteristicValues.characterId, character!.id),
                    eq(characteristicValues.characteristicId, 1),
                ),
            )
            .limit(1);
        await characteristicValuesService.updateValue(user!.userId, 1, {
            merit: !beforeUpdate!.merit,
        });

        const [afterUpdate] = await db
            .select()
            .from(characteristicValues)
            .where(
                and(
                    eq(characteristicValues.characterId, character!.id),
                    eq(characteristicValues.characteristicId, 1),
                ),
            )
            .limit(1);
        expect(afterUpdate!.merit).toBe(!beforeUpdate!.merit);
    });
    it('throw UserNotFoundError', async () => {
        const nonExistentUserId = randomUUID();
        await expect(
            characteristicValuesService.updateValue(nonExistentUserId, 1, {}),
        ).rejects.toThrow(UserNotFoundError);
    });
    it('throw ActiveCharacterNotFoundError', async () => {
        const userId = randomUUID();
        await db
            .insert(users)
            .values({ userId: userId })
            .returning({ id: users.id, userId: users.userId });
        await expect(
            characteristicValuesService.updateValue(userId, 1, {}),
        ).rejects.toThrow(ActiveCharacterNotFoundError);
    });
});
