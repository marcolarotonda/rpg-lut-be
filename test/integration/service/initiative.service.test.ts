import type { Db } from '@/db/db.js';
import {
    characteristicValues,
    characteristics,
    characters,
    classes,
    initiativeItem,
    races,
    users,
} from '@/db/index.js';
import { CharacteristicValueNotFoundError } from '@/errors/characteristic-values.errors.js';
import {
    type CharactersRepo,
    createCharactersRepo,
} from '@/repository/characters.repo.js';
import {
    type InitiativeItemRepo,
    createInitiativeItemRepo,
} from '@/repository/initiative-item.repo.js';
import { createDiceService } from '@/service/dice.service.js';
import { createInitiativeEventsService } from '@/service/initiative-events.service.js';
import {
    type InitiativeService,
    createInitiativeService,
} from '@/service/initiative.service.js';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { randomUUID } from 'crypto';
import { asc, eq } from 'drizzle-orm';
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
let initiativeItemRepo: InitiativeItemRepo;
let charactersRepo: CharactersRepo;
let initiativeService: InitiativeService;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await migrateTestSchema(db);

    initiativeItemRepo = createInitiativeItemRepo(db);
    charactersRepo = createCharactersRepo(db);

    initiativeService = createInitiativeService(
        db,
        initiativeItemRepo,
        charactersRepo,
        createDiceService(),
        createInitiativeEventsService(),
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
    vi.restoreAllMocks();
});

async function createActiveCharacter(
    name: string,
    coraggioModifier?: number,
): Promise<number> {
    const [user] = await db
        .insert(users)
        .values({ userId: randomUUID() })
        .returning({ id: users.id });
    const [race] = await db
        .insert(races)
        .values({ name: `${name}-race`, health: 8, mana: 0 })
        .returning({ id: races.id });
    const [cls] = await db
        .insert(classes)
        .values({ name: `${name}-class`, healthModifier: 0, manaModifier: 0 })
        .returning({ id: classes.id });
    const [character] = await db
        .insert(characters)
        .values({
            userId: user!.id,
            name,
            raceId: race!.id,
            classId: cls!.id,
        })
        .returning({ id: characters.id });

    if (coraggioModifier !== undefined) {
        const [coraggio] = await db
            .select({ id: characteristics.id })
            .from(characteristics)
            .where(eq(characteristics.name, 'Coraggio'))
            .limit(1);

        await db.insert(characteristicValues).values({
            characterId: character!.id,
            characteristicId: coraggio!.id,
            modifier: coraggioModifier,
            dices: 1,
            merit: false,
        });
    }

    return character!.id;
}

describe('calculate', () => {
    it('rolls and stores initiative sorted by value descending', async () => {
        await createActiveCharacter('Aragorn', 10);
        await createActiveCharacter('Legolas', 5);
        vi.spyOn(Math, 'random').mockReturnValue(0);

        const result = await initiativeService.calculate();

        expect(result).toEqual([
            expect.objectContaining({
                combatant: 'Aragorn',
                value: 10,
                order: 0,
            }),
            expect.objectContaining({
                combatant: 'Legolas',
                value: 5,
                order: 1,
            }),
        ]);
    });

    it('persists the calculated initiative in the database', async () => {
        await createActiveCharacter('Aragorn', 10);
        vi.spyOn(Math, 'random').mockReturnValue(0);

        await initiativeService.calculate();

        const stored = await db.select().from(initiativeItem);
        expect(stored).toEqual([
            expect.objectContaining({
                combatant: 'Aragorn',
                value: 10,
                order: 0,
            }),
        ]);
    });

    it('replaces the previously stored initiative on a new calculation', async () => {
        await createActiveCharacter('Aragorn', 10);
        vi.spyOn(Math, 'random').mockReturnValue(0);

        await initiativeService.calculate();
        await initiativeService.calculate();

        const stored = await db.select().from(initiativeItem);
        expect(stored).toHaveLength(1);
    });

    it('throws CharacteristicValueNotFoundError when a character has no Coraggio value', async () => {
        await createActiveCharacter('Aragorn');

        await expect(initiativeService.calculate()).rejects.toThrow(
            CharacteristicValueNotFoundError,
        );
    });
});

describe('calculateFromRequest', () => {
    it('rolls initiative for the requested combatant', async () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);

        const result = await initiativeService.calculateFromRequest({
            name: 'Goblin',
            modifier: 3,
        });

        expect(result).toEqual([
            expect.objectContaining({
                combatant: 'Goblin',
                value: 3,
                order: 0,
            }),
        ]);
    });

    it('rolls quantity entries for the requested combatant', async () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);

        const result = await initiativeService.calculateFromRequest({
            name: 'Goblin',
            modifier: 3,
            quantity: 2,
        });

        expect(result).toEqual([
            expect.objectContaining({
                combatant: 'Goblin',
                value: 3,
                order: 0,
            }),
            expect.objectContaining({
                combatant: 'Goblin',
                value: 3,
                order: 1,
            }),
        ]);
    });

    it('merges the new combatant with the previously stored initiative', async () => {
        await createActiveCharacter('Aragorn', 10);
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await initiativeService.calculate();

        const result = await initiativeService.calculateFromRequest({
            name: 'Goblin',
            modifier: 20,
        });

        expect(result).toEqual([
            expect.objectContaining({
                combatant: 'Goblin',
                value: 20,
                order: 0,
            }),
            expect.objectContaining({
                combatant: 'Aragorn',
                value: 10,
                order: 1,
            }),
        ]);
    });

    it('persists the merged initiative in the database', async () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);

        await initiativeService.calculateFromRequest({
            name: 'Goblin',
            modifier: 3,
        });

        const stored = await db.select().from(initiativeItem);
        expect(stored).toEqual([
            expect.objectContaining({
                combatant: 'Goblin',
                value: 3,
                order: 0,
            }),
        ]);
    });
});

describe('retrieve', () => {
    it('returns an empty array when no initiative has been stored', async () => {
        const result = await initiativeService.retrieve();

        expect(result).toEqual([]);
    });

    it('returns the stored initiative items', async () => {
        await createActiveCharacter('Aragorn', 10);
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await initiativeService.calculate();

        const result = await initiativeService.retrieve();

        expect(result).toEqual([
            expect.objectContaining({
                combatant: 'Aragorn',
                value: 10,
                order: 0,
            }),
        ]);
    });
});

describe('delete', () => {
    it('removes all stored initiative items', async () => {
        await createActiveCharacter('Aragorn', 10);
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await initiativeService.calculate();

        await initiativeService.delete();

        const stored = await db.select().from(initiativeItem);
        expect(stored).toEqual([]);
    });
});

describe('update', () => {
    it('updates the value of a stored initiative item', async () => {
        await createActiveCharacter('Aragorn', 10);
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const [item] = await initiativeService.calculate();

        const [stored] = await db
            .select()
            .from(initiativeItem)
            .where(eq(initiativeItem.combatant, item!.combatant));

        await initiativeService.update(stored!.id, { value: 42 });

        const [updated] = await db
            .select()
            .from(initiativeItem)
            .where(eq(initiativeItem.id, stored!.id));
        expect(updated!.value).toBe(42);
    });

    it('resorts and renumbers every stored item when a value change moves its rank', async () => {
        await createActiveCharacter('Aragorn', 10);
        await createActiveCharacter('Legolas', 8);
        await createActiveCharacter('Gimli', 5);
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await initiativeService.calculate();

        const [aragorn, legolas, gimli] = await db
            .select()
            .from(initiativeItem)
            .orderBy(asc(initiativeItem.order));

        await initiativeService.update(gimli!.id, { value: 20 });

        const stored = await db
            .select()
            .from(initiativeItem)
            .orderBy(asc(initiativeItem.order));
        expect(stored).toEqual([
            expect.objectContaining({ id: gimli!.id, value: 20, order: 0 }),
            expect.objectContaining({ id: aragorn!.id, value: 10, order: 1 }),
            expect.objectContaining({ id: legolas!.id, value: 8, order: 2 }),
        ]);
    });

    it('renumbers every stored item consistently when moving one to a new position', async () => {
        await createActiveCharacter('Aragorn', 10);
        await createActiveCharacter('Legolas', 8);
        await createActiveCharacter('Gimli', 5);
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await initiativeService.calculate();

        const [aragorn, legolas, gimli] = await db
            .select()
            .from(initiativeItem)
            .orderBy(asc(initiativeItem.order));

        await initiativeService.update(gimli!.id, { order: 0 });

        const stored = await db
            .select()
            .from(initiativeItem)
            .orderBy(asc(initiativeItem.order));
        expect(stored).toEqual([
            expect.objectContaining({ id: gimli!.id, order: 0 }),
            expect.objectContaining({ id: aragorn!.id, order: 1 }),
            expect.objectContaining({ id: legolas!.id, order: 2 }),
        ]);
    });

    it('updates the name of a stored initiative item', async () => {
        await createActiveCharacter('Aragorn', 10);
        vi.spyOn(Math, 'random').mockReturnValue(0);
        await initiativeService.calculate();

        const [stored] = await db.select().from(initiativeItem);

        await initiativeService.update(stored!.id, { name: 'Renamed' });

        const [updated] = await db
            .select()
            .from(initiativeItem)
            .where(eq(initiativeItem.id, stored!.id));
        expect(updated!.combatant).toBe('Renamed');
    });
});
