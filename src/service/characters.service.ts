import type { Db } from '@/db/db.js';
import type { Character } from '@/db/index.js';
import type { CharacteristicValuesInsert } from '@/db/schema/characteristic-values.js';
import type { Characteristic } from '@/db/schema/characteristics.js';
import type { ClassWithDoubleDicesAndAbilities } from '@/db/schema/classes.js';
import type { RaceWithAbilitiesAndModifiers } from '@/db/schema/races.js';
import { CharacteristicsNotInitializedError } from '@/errors/characteristics.errors.js';
import {
    ActiveCharacterExistsError,
    CharacterAlreadyExistsError,
} from '@/errors/characters.errors.js';
import { ClassNotFoundError } from '@/errors/classes-errors.js';
import { RaceNotFoundError } from '@/errors/races.errors.js';
import type { CharacteristicValuesRepo } from '@/repository/characteristic-values.repo.js';
import type { CharacteristicsRepo } from '@/repository/characteristics-repo.js';
import type { CharactersRepo } from '@/repository/characters.repo.js';
import type { ClassesRepo } from '@/repository/classes.repo.js';
import type { RacesRepo } from '@/repository/races.repo.js';

import type { DiceService } from './dice.service.js';

export function createCharactersService(
    db: Db,
    charactersRepo: CharactersRepo,
    racesRepo: RacesRepo,
    classesRepo: ClassesRepo,
    characteristicsRepo: CharacteristicsRepo,
    characteristicValuesRepo: CharacteristicValuesRepo,
    diceService: DiceService,
) {
    return {
        createCharacter: async (input: CreateCharacter): Promise<void> => {
            // one active character per user: checked here, not by the database
            await checkNoActiveCharacter(charactersRepo, input.userId);
            await checkCharacterNotExist(
                charactersRepo,
                input.userId,
                input.name,
            );
            const race = await checkRaceExist(racesRepo, input.raceId);
            const cls = await checkClassExist(classesRepo, input.classId);
            const { health, mana } = computeStats(race, cls);
            const gold = computeInitialGold(diceService);
            const createChar = {
                userId: input.userId,
                name: input.name,
                maxHealth: health,
                actualHealth: health,
                maxMana: mana,
                actualMana: mana,
                raceId: race.id,
                classId: cls.id,
                gold: gold,
            };

            await db.transaction(async (tx) => {
                const { characterId } = await charactersRepo.insert(
                    createChar,
                    tx,
                );

                const characteristics =
                    await fetchCharacteristics(characteristicsRepo);
                const merit = computeRandomMerit(characteristics);
                const values = computeCharacteristicValues(
                    characteristics,
                    characterId,
                    race,
                    cls,
                    merit,
                );
                await characteristicValuesRepo.insertAll(values, tx);
            });
        },
        findActiveByUserId: async (userId: string): Promise<Character> => {
            return await charactersRepo.findActiveByUserId(userId);
        },
        updateCharacter: async (
            characterId: number,
            updateBody: CharacterUpdateBody,
        ): Promise<void> => {
            await charactersRepo.updateCharacter(characterId, updateBody);
        },

        deactivateCharacter: async (characterId: number) => {
            await charactersRepo.deactivate(characterId);
        },
    };
}

export type CharacterUpdateBody = {
    name?: string;
    armor?: number;
    actualHealth?: number;
    maxHealth?: number;
    actualMana?: number;
    maxMana?: number;
    exp?: number;
    gold?: number;
};

async function checkNoActiveCharacter(
    charactersRepo: CharactersRepo,
    userId: string,
) {
    if (await charactersRepo.hasActiveCharacter(userId)) {
        throw new ActiveCharacterExistsError(userId);
    }
}

async function checkCharacterNotExist(
    charactersRepo: CharactersRepo,
    userId: string,
    name: string,
) {
    const exists = await charactersRepo.characterExists(userId, name);
    if (exists) {
        throw new CharacterAlreadyExistsError(userId, name);
    }
}

async function checkRaceExist(racesRepo: RacesRepo, raceId: number) {
    const race = await racesRepo.findById(raceId);
    if (!race) {
        throw new RaceNotFoundError(raceId);
    }
    return race;
}

async function checkClassExist(classesRepo: ClassesRepo, classId: number) {
    const cls = await classesRepo.findById(classId);
    if (!cls) {
        throw new ClassNotFoundError(classId);
    }
    return cls;
}

function computeStats(
    race: RaceWithAbilitiesAndModifiers,
    cls: ClassWithDoubleDicesAndAbilities,
) {
    const health = race.health + cls.healthModifier;
    const mana = race.mana + cls.manaModifier;
    return { health, mana };
}

function computeInitialGold(diceService: DiceService) {
    return 70 + diceService.roll({ dice: 6 }) * 10;
}

async function fetchCharacteristics(characteristicsRepo: CharacteristicsRepo) {
    const characteristics = await characteristicsRepo.findAll();
    if (characteristics.length !== 8) {
        throw new CharacteristicsNotInitializedError(characteristics);
    }
    return characteristics;
}

function computeRandomMerit(characteristics: Characteristic[]) {
    return characteristics[Math.floor(Math.random() * characteristics.length)]!;
}

function computeCharacteristicValues(
    characteristics: Characteristic[],
    characterId: number,
    race: RaceWithAbilitiesAndModifiers,
    cls: ClassWithDoubleDicesAndAbilities,
    merit: Characteristic,
) {
    const values: CharacteristicValuesInsert[] = characteristics.map((c) => ({
        characterId: characterId,
        characteristicId: c.id,
        modifier:
            race.modifiers.find((m) => m.characteristicId === c.id)?.modifier ??
            0,
        dices: cls.doubleDices.find((dd) => dd.id === c.id) ? 2 : 1,
        merit: c.id == merit.id,
    }));
    return values;
}

export type CharactersService = ReturnType<typeof createCharactersService>;
export type CreateCharacter = {
    userId: string;
    name: string;
    raceId: number;
    classId: number;
};
