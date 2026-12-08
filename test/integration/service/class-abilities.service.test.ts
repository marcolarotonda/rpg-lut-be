import type { Db } from '@/db/db.js';
import { classAbilities, classClassAbilities, classes } from '@/db/index.js';
import { createClassAbilitiesRepo } from '@/repository/class-abilities.repo.js';
import {
    type ClassAbilitiesService,
    createClassAbilitiesService,
} from '@/service/class-abilities.service.js';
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
let classAbilitiesService: ClassAbilitiesService;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await migrateTestSchema(db);

    const classAbilitiesRepo = createClassAbilitiesRepo(db);
    classAbilitiesService = createClassAbilitiesService(classAbilitiesRepo);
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

describe('findByClassId', () => {
    it('should return empty', async () => {
        const result = await classAbilitiesService.findByClassId(1);
        expect(result).toHaveLength(0);
    });
    it('should return abilities associated with the class', async () => {
        const [cls] = await db
            .insert(classes)
            .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
            .returning({ id: classes.id });
        const [ability] = await db
            .insert(classAbilities)
            .values({ name: 'my-ability', description: 'my-description' })
            .returning();
        await db.insert(classClassAbilities).values({
            classId: cls!.id,
            classAbilityId: ability!.id,
        });

        const result = await classAbilitiesService.findByClassId(cls!.id);
        expect(result).toEqual([ability]);
    });
    it('should not return abilities associated with other classes', async () => {
        const [[cls], [otherCls]] = await Promise.all([
            db
                .insert(classes)
                .values({ name: 'warrior', healthModifier: 3, manaModifier: 0 })
                .returning({ id: classes.id }),
            db
                .insert(classes)
                .values({
                    name: 'sorcerer',
                    healthModifier: 0,
                    manaModifier: 3,
                })
                .returning({ id: classes.id }),
        ]);
        const [ability] = await db
            .insert(classAbilities)
            .values({ name: 'my-ability', description: 'my-description' })
            .returning();
        await db.insert(classClassAbilities).values({
            classId: cls!.id,
            classAbilityId: ability!.id,
        });

        const result = await classAbilitiesService.findByClassId(otherCls!.id);
        expect(result).toHaveLength(0);
    });
});
