import type { Db } from '@/db/db.js';
import {
    type Characteristic,
    classAbilities,
    classClassAbilities,
    classDoubleDices,
    classes,
} from '@/db/index.js';
import {
    type CharacteristicsRepo,
    createCharacteristicsRepo,
} from '@/repository/characteristics-repo.js';
import { createClassesRepo } from '@/repository/classes.repo.js';
import {
    type ClassesService,
    createClassesService,
} from '@/service/classes.service.js';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { Pool } from 'pg';
import {
    afterAll,
    afterEach,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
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
let classesService: ClassesService;
let characteristicsRepo: CharacteristicsRepo;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await migrateTestSchema(db);

    characteristicsRepo = createCharacteristicsRepo(db);

    const classesRepo = createClassesRepo(db);
    classesService = createClassesService(classesRepo);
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

describe('findAll', () => {
    it('should return empty', async () => {
        const classes = await classesService.findAll();
        expect(classes).toHaveLength(0);
    });
    it('should return 2 classes after insert', async () => {
        await db.insert(classes).values([
            {
                name: 'warrior',
                healthModifier: 3,
                manaModifier: 0,
            },
            {
                name: 'sorcerer',
                healthModifier: 0,
                manaModifier: 3,
            },
        ]);
        const result = await classesService.findAll();
        expect(result).toHaveLength(2);
    });
    it('should return class with double dices and abilities', async () => {
        const [cls] = await db
            .insert(classes)
            .values([
                {
                    name: 'warrior',
                    healthModifier: 3,
                    manaModifier: 0,
                },
            ])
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
        await db.insert(classClassAbilities).values([
            {
                classId: cls!.id,
                classAbilityId: ability!.id,
            },
        ]);
        const characteristics: Characteristic[] =
            await characteristicsRepo.findAll();
        const doubleDices = await db
            .insert(classDoubleDices)
            .values([
                {
                    classId: cls!.id,
                    characteristicId: characteristics.find(
                        (c) => c.name === 'Agilità',
                    )!.id,
                },
                {
                    classId: cls!.id,
                    characteristicId: characteristics.find(
                        (c) => c.name === 'Coraggio',
                    )!.id,
                },
                {
                    classId: cls!.id,
                    characteristicId: characteristics.find(
                        (c) => c.name === 'Forza',
                    )!.id,
                },
            ])
            .returning();
        const result = await classesService.findAll();
        expect(result).toHaveLength(1);
        const fullClass = result[0];
        const doubleDicesCharacteristics = doubleDices.map((dd) =>
            characteristics.find((c) => c.id === dd.characteristicId),
        );
        expect(fullClass).toEqual({
            id: cls!.id,
            name: 'warrior',
            healthModifier: 3,
            manaModifier: 0,
            abilities: [ability],
            doubleDices: doubleDicesCharacteristics,
        });
    });
});
describe('findById', () => {
    it('should return undefined', async () => {
        const cls = await classesService.findById(1);
        expect(cls).toBeUndefined();
    });
    it('should return class after insert', async () => {
        const [result] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        const cls = await classesService.findById(result!.id);
        expect(cls).toEqual({
            id: result!.id,
            name: 'warrior',
            healthModifier: 3,
            manaModifier: 0,
            abilities: [],
            doubleDices: [],
        });
    });
});
