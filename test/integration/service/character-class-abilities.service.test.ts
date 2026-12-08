import type { Db } from '@/db/db.js';
import {
    characterClassAbilities,
    classAbilities,
    classClassAbilities,
    classes,
    races,
    users,
} from '@/db/index.js';
import { ActiveCharacterNotFoundError } from '@/errors/characters.errors.js';
import { ClassAbilityIncompatibleWithClass } from '@/errors/class-class-abilities.errors.js';
import { UserNotFoundError } from '@/errors/users.errors.js';
import { createCharacterClassAbilities } from '@/repository/character-class-abilities.repo.js';
import { createCharacteristicValuesRepo } from '@/repository/characteristic-values.repo.js';
import { createCharacteristicsRepo } from '@/repository/characteristics-repo.js';
import {
    type CharactersRepo,
    createCharactersRepo,
} from '@/repository/characters.repo.js';
import { createClassClassAbilitiesRepo } from '@/repository/class-class-abilities.repo.js';
import { createClassesRepo } from '@/repository/classes.repo.js';
import { createRacesRepo } from '@/repository/races.repo.js';
import {
    type CharacterClassAbilitiesService,
    createCharacterClassAbilitiesService,
} from '@/service/character-class-abilities.service.js';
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
let characterClassAbilitiesService: CharacterClassAbilitiesService;
let charactersRepo: CharactersRepo;
let charactersService: CharactersService;

beforeAll(async () => {
    const pg = await createPgContainer();
    container = pg.container;
    db = pg.db;
    pool = pg.pool;

    await migrateTestSchema(db);

    charactersRepo = createCharactersRepo(db);

    charactersService = createCharactersService(
        db,
        charactersRepo,
        createRacesRepo(db),
        createClassesRepo(db),
        createCharacteristicsRepo(db),
        createCharacteristicValuesRepo(db),
        createDiceService(),
    );

    characterClassAbilitiesService = createCharacterClassAbilitiesService(
        createCharacterClassAbilities(db),
        charactersRepo,
        createClassClassAbilitiesRepo(db),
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

async function createCharacterForUser() {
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

    const character = await charactersRepo.findActiveByUserId(user!.userId);

    return { user: user!, class: cls!, character };
}

describe('addClassAbilityToCharacter', () => {
    it('should insert the class ability for the character', async () => {
        const { user, class: cls, character } = await createCharacterForUser();
        const [ability] = await db
            .insert(classAbilities)
            .values({ name: 'my-ability', description: 'my-description' })
            .returning({ id: classAbilities.id });
        await db.insert(classClassAbilities).values({
            classId: cls.id,
            classAbilityId: ability!.id,
        });

        await characterClassAbilitiesService.addClassAbilityToCharacter(
            user.userId,
            ability!.id,
        );

        const [inserted] = await db
            .select()
            .from(characterClassAbilities)
            .where(
                and(
                    eq(characterClassAbilities.characterId, character.id),
                    eq(characterClassAbilities.classAbilityId, ability!.id),
                ),
            )
            .limit(1);
        expect(inserted).toBeDefined();
    });

    it('should throw UserNotFoundError when user does not exist', async () => {
        const nonExistentUserId = randomUUID();
        await expect(
            characterClassAbilitiesService.addClassAbilityToCharacter(
                nonExistentUserId,
                1,
            ),
        ).rejects.toThrow(UserNotFoundError);
    });

    it('should throw ActiveCharacterNotFoundError when user has no active character', async () => {
        const userId = randomUUID();
        await db.insert(users).values({ userId });

        await expect(
            characterClassAbilitiesService.addClassAbilityToCharacter(
                userId,
                1,
            ),
        ).rejects.toThrow(ActiveCharacterNotFoundError);
    });

    it('should throw ClassAbilityIncompatibleWithClass when the class cannot acquire the ability', async () => {
        const { user } = await createCharacterForUser();
        const [ability] = await db
            .insert(classAbilities)
            .values({ name: 'unrelated-ability', description: 'description' })
            .returning({ id: classAbilities.id });
        // not adding mapping from class ability to class

        await expect(
            characterClassAbilitiesService.addClassAbilityToCharacter(
                user.userId,
                ability!.id,
            ),
        ).rejects.toThrow(ClassAbilityIncompatibleWithClass);
    });
});

describe('deleteClassAbilityFromCharacter', () => {
    it('should delete the class ability for the character', async () => {
        const { user, character } = await createCharacterForUser();
        const [ability] = await db
            .insert(classAbilities)
            .values({ name: 'my-ability', description: 'my-description' })
            .returning({ id: classAbilities.id });
        await db.insert(characterClassAbilities).values({
            characterId: character.id,
            classAbilityId: ability!.id,
        });

        await characterClassAbilitiesService.deleteClassAbilityFromCharacter(
            user.userId,
            ability!.id,
        );

        const [deleted] = await db
            .select()
            .from(characterClassAbilities)
            .where(
                and(
                    eq(characterClassAbilities.characterId, character.id),
                    eq(characterClassAbilities.classAbilityId, ability!.id),
                ),
            )
            .limit(1);
        expect(deleted).toBeUndefined();
    });

    it('should not throw and leave data untouched when the character does not own the class ability', async () => {
        const { user, character } = await createCharacterForUser();
        const [ownedAbility] = await db
            .insert(classAbilities)
            .values({ name: 'owned-ability', description: 'description' })
            .returning({ id: classAbilities.id });
        await db.insert(characterClassAbilities).values({
            characterId: character.id,
            classAbilityId: ownedAbility!.id,
        });
        const [notOwnedAbility] = await db
            .insert(classAbilities)
            .values({ name: 'not-owned-ability', description: 'description' })
            .returning({ id: classAbilities.id });

        await expect(
            characterClassAbilitiesService.deleteClassAbilityFromCharacter(
                user.userId,
                notOwnedAbility!.id,
            ),
        ).resolves.toBeUndefined();

        const [stillOwned] = await db
            .select()
            .from(characterClassAbilities)
            .where(
                and(
                    eq(characterClassAbilities.characterId, character.id),
                    eq(
                        characterClassAbilities.classAbilityId,
                        ownedAbility!.id,
                    ),
                ),
            )
            .limit(1);
        expect(stillOwned).toBeDefined();
    });

    it('should throw UserNotFoundError when user does not exist', async () => {
        const nonExistentUserId = randomUUID();
        await expect(
            characterClassAbilitiesService.deleteClassAbilityFromCharacter(
                nonExistentUserId,
                1,
            ),
        ).rejects.toThrow(UserNotFoundError);
    });

    it('should throw ActiveCharacterNotFoundError when user has no active character', async () => {
        const userId = randomUUID();
        await db.insert(users).values({ userId });

        await expect(
            characterClassAbilitiesService.deleteClassAbilityFromCharacter(
                userId,
                1,
            ),
        ).rejects.toThrow(ActiveCharacterNotFoundError);
    });
});
