import { characters, classes, items, races, users } from '@/db/index.js';
import type { schema } from '@/db/schema.js';
import { UnauthorizedOperationError } from '@/errors/app.errors.js';
import {
    EmptyItemUpdateError,
    ItemNotFoundError,
} from '@/errors/items.errors.js';
import { createCharactersRepo } from '@/repository/characters.repo.js';
import { createItemsRepo } from '@/repository/items.repo.js';
import {
    type ItemsService,
    createItemsService,
} from '@/service/items.service.js';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { randomUUID } from 'node:crypto';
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
let itemsService: ItemsService;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await migrateTestSchema(db);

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
    it('throw UnauthorizedOperationError when userId and characterId do not match', async () => {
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
            UnauthorizedOperationError,
        );
    });
});

describe('update', () => {
    it('successful when updating name', async () => {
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

        const [beforeUpdate] = await db
            .select()
            .from(items)
            .where(eq(items.id, itemId));
        await itemsService.update(itemId, { name: 'Sword' }, userId);
        const [afterUpdate] = await db
            .select()
            .from(items)
            .where(eq(items.id, itemId));
        expect(afterUpdate).toEqual({ ...beforeUpdate, name: 'Sword' });
    });
    it('successful when updating description', async () => {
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

        const [beforeUpdate] = await db
            .select()
            .from(items)
            .where(eq(items.id, itemId));
        await itemsService.update(
            itemId,
            { description: 'a beautiful sword' },
            userId,
        );
        const [afterUpdate] = await db
            .select()
            .from(items)
            .where(eq(items.id, itemId));
        expect(afterUpdate).toEqual({
            ...beforeUpdate,
            description: 'a beautiful sword',
        });
    });
    it('successful when updating quantity', async () => {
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

        const [beforeUpdate] = await db
            .select()
            .from(items)
            .where(eq(items.id, itemId));
        await itemsService.update(itemId, { quantity: 2 }, userId);
        const [afterUpdate] = await db
            .select()
            .from(items)
            .where(eq(items.id, itemId));
        expect(afterUpdate).toEqual({ ...beforeUpdate, quantity: 2 });
    });
    it('successful when updating value', async () => {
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

        const [beforeUpdate] = await db
            .select()
            .from(items)
            .where(eq(items.id, itemId));
        await itemsService.update(itemId, { value: 100 }, userId);
        const [afterUpdate] = await db
            .select()
            .from(items)
            .where(eq(items.id, itemId));
        expect(afterUpdate).toEqual({ ...beforeUpdate, value: 100 });
    });
    it('throw EmptyItemUpdateError when updating with empty body', async () => {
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

        await expect(itemsService.update(itemId, {}, userId)).rejects.toThrow(
            new EmptyItemUpdateError(),
        );
    });
    it('throw ItemNotFoundError when updating non-existeng item', async () => {
        await expect(
            itemsService.update(1, { name: 'new-name' }, 'userID'),
        ).rejects.toThrow(new ItemNotFoundError(1));
    });
    it('throw UnauthorizedOperationError when updating an item held by another character', async () => {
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

        const myUserId = randomUUID();
        await expect(
            itemsService.update(itemId, { name: 'new-name' }, myUserId),
        ).rejects.toThrow(
            new UnauthorizedOperationError('ItemUpdate', myUserId),
        );
    });
});

describe('delete', () => {
    it('throw ItemNotFoundError', async () => {
        await expect(itemsService.delete(1, 'userId')).rejects.toThrow(
            new ItemNotFoundError(1),
        );
    });
    it('successful after inser', async () => {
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

        await itemsService.delete(itemId, userId);

        const [item] = await db
            .select()
            .from(items)
            .where(eq(items.id, itemId));
        expect(item).toBeUndefined();
    });
    it('throw UnauthorizedOperationError when deleting an item held by another character', async () => {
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

        const myUserId = randomUUID();
        await expect(itemsService.delete(itemId, myUserId)).rejects.toThrow(
            new UnauthorizedOperationError('ItemDelete', myUserId),
        );
    });
});
