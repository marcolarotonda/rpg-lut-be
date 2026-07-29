import type { Db } from '@/db/db.js';
import { users } from '@/db/index.js';
import {
    UserAlreadyRegisteredError,
    UserNotFoundError,
} from '@/errors/users.errors.js';
import { type UsersRepo, createUsersRepo } from '@/repository/users.repo.js';
import {
    type UsersService,
    createUsersService,
} from '@/service/user.service.js';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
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
let db: Db;
let pool: Pool;
let usersRepo: UsersRepo;
let usersService: UsersService;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await initSchema(db);

    usersRepo = createUsersRepo(db);
    usersService = createUsersService(usersRepo);
});

afterAll(async () => {
    await closePool(pool);
    await stopContainer(container);
});

afterEach(async () => {
    await truncateSchema(db);
});

describe('getUser', () => {
    it('throw UserNotFoundError', async () => {
        await expect(usersService.getUser(randomUUID())).rejects.toThrow(
            UserNotFoundError,
        );
    });
    it('return user after insert', async () => {
        const uuid = randomUUID();
        await db.insert(users).values({
            userId: uuid,
        });

        const user = await usersService.getUser(uuid);
        expect(user.userId).toBe(uuid);
    });
});
describe('createUser', () => {
    it('throw UserAlreadyRegisteredError', async () => {
        const uuid = randomUUID();
        await db.insert(users).values({
            userId: uuid,
        });

        await expect(usersService.createUser(uuid)).rejects.toThrow(
            UserAlreadyRegisteredError,
        );
    });
    it('successful', async () => {
        const uuid = randomUUID();
        await usersService.createUser(uuid);
        const user = await usersService.getUser(uuid);
        expect(user.userId).toBe(uuid);
    });
});
