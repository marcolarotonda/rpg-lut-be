import { characters, classes, races, users } from '@/db/index.js';
import type { schema } from '@/db/schema.js';
import { UnauthorizedItemsInsertError } from '@/errors/items.errors.js';
import { createCharactersRepo } from '@/repository/characters.repo.js';
import { createItemsRepo } from '@/repository/items.repo.js';
import {
    type ItemsService,
    createItemsService,
} from '@/service/items.service.js';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import {
    closePool,
    createPgContainer,
    initSchema,
    stopContainer,
    truncateSchema,
} from '../utils/container.db.js';

let container: StartedPostgreSqlContainer;
let db: NodePgDatabase<typeof schema>;
let pool: Pool;
let itemsService: ItemsService;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await initSchema(db);

    const itemsRepo = createItemsRepo(db);
    const charactersRepo = createCharactersRepo(db);
    itemsService = createItemsService(itemsRepo, charactersRepo);
});

afterAll(async () => {
    await closePool(pool);
    await stopContainer(container);
});

afterEach(async () => {
    await truncateSchema(db);
});

describe('insert', () => {
    it('insert successful', async () => {
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'rougue', healthModifier: 2, manaModifier: 1 })
            .returning({ id: classes.id });

        const userId = randomUUID();
        const [user] = await db
            .insert(users)
            .values({ userId: userId })
            .returning({ id: users.id });
        const [character] = await db
            .insert(characters)
            .values({
                name: 'my-character',
                raceId: race!.id,
                classId: cls!.id,
                userId: user!.id,
            })
            .returning({ id: characters.id });
        const { itemId } = await itemsService.insert(
            { name: 'sword', characterId: character!.id },
            userId,
        );

        expect(itemId).toBeGreaterThanOrEqual(1);
    });
    it('throw UnauthorizedItemsInsertError when userId and characterId do not match', async () => {
        const [race] = await db
            .insert(races)
            .values({ name: 'human', health: 8, mana: 0 })
            .returning({ id: races.id });
        const [cls] = await db
            .insert(classes)
            .values({ name: 'rougue', healthModifier: 2, manaModifier: 1 })
            .returning({ id: classes.id });

        const userId = randomUUID();
        const [user] = await db
            .insert(users)
            .values({ userId: userId })
            .returning({ id: users.id });
        const [character] = await db
            .insert(characters)
            .values({
                name: 'my-character',
                raceId: race!.id,
                classId: cls!.id,
                userId: user!.id,
            })
            .returning({ id: characters.id });

        const item = { name: 'sword', characterId: character!.id };
        const wrongUserId = randomUUID();
        await expect(itemsService.insert(item, wrongUserId)).rejects.toThrow(
            UnauthorizedItemsInsertError,
        );
    });
});
