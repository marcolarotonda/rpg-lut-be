import { races } from '@/db/index.js';
import type { schema } from '@/db/schema.js';
import { createRacesRepo } from '@/repository/races.repo.js';
import {
    type RacesService,
    createRacesService,
} from '@/service/races.service.js';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { Pool } from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import {
    closePool,
    createPgContainer,
    migrateTestSchema,
    stopContainer,
    truncateSchema,
} from '../utils/container.db.js';

let container: StartedPostgreSqlContainer;
let db: NodePgDatabase<typeof schema>;
let pool: Pool;
let racesService: RacesService;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await migrateTestSchema(db);

    const racesRepo = createRacesRepo(db);
    racesService = createRacesService(racesRepo);
});

afterAll(async () => {
    await closePool(pool);
    await stopContainer(container);
});

afterEach(async () => {
    await truncateSchema(db);
});

describe('findAll', () => {
    it('should return empty', async () => {
        const result = await racesService.findAll();
        expect(result).toHaveLength(0);
    });
    it('should return 2 races after insert', async () => {
        await db.insert(races).values([
            {
                name: 'human',
                health: 8,
                mana: 0,
            },
            {
                name: 'elf',
                health: 6,
                mana: 3,
            },
        ]);
        const result = await racesService.findAll();
        expect(result).toHaveLength(2);
    });
});
