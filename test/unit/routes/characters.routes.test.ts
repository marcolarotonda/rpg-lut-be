import { type Character, type CreateCharacter } from '@/db/index.js';
import { CharacteristicsNotInitializedError } from '@/errors/characteristics.errors.js';
import {
    ActiveCharacterNotFoundError,
    CharacterAlreadyExistsError,
    CharacterInsertError,
} from '@/errors/characters.errors.js';
import { ClassNotFoundError } from '@/errors/classes-errors.js';
import { NegativeAdditionalDicesError } from '@/errors/dice.errors.js';
import { RaceNotFoundError } from '@/errors/races.errors.js';
import { UserNotFoundError } from '@/errors/users.errors.js';
import charactersRoutes from '@/routes/characters.routes.js';
import type { FastifyInstance } from 'fastify';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { initApp } from '../utils/unit.test.utils.js';

let app: FastifyInstance;

const mockCharactersService = {
    createCharacter: vi.fn(),
    findActiveByUserId: vi.fn(),
    updateCharacter: vi.fn(),
    deactivateCharacter: vi.fn(),
};

beforeAll(async () => {
    app = initApp(
        { charactersService: mockCharactersService },
        charactersRoutes,
        {
            userId: 'userId',
            email: 'test@email.com',
            roles: ['user'],
        },
    );
    await app.ready();
});

beforeEach(async () => {
    vi.clearAllMocks();
});

describe('post /characters', () => {
    it('201', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/characters',
            body: {
                name: 'my-name',
                classId: 1,
                raceId: 1,
            },
        });
        expect(response.statusCode).toBe(201);
        expect(response.json()).toEqual({ message: 'created' });
        expect(mockCharactersService.createCharacter).toHaveBeenCalledOnce();
    });
    it('409 when character already exists', async () => {
        mockCharactersService.createCharacter.mockRejectedValue(
            new CharacterAlreadyExistsError('userId', 'my-name'),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/characters',
            body: {
                name: 'my-name',
                classId: 1,
                raceId: 1,
            },
        });
        expect(response.statusCode).toBe(409);
        expect(response.json()).toEqual({
            message:
                'character with name my-name and userId userId already exists',
        });
        expect(mockCharactersService.createCharacter).toHaveBeenCalledOnce();
    });
    it('404 when creating character with non-existing race', async () => {
        mockCharactersService.createCharacter.mockRejectedValue(
            new RaceNotFoundError(1),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/characters',
            body: {
                name: 'my-name',
                classId: 1,
                raceId: 2,
            },
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'race with id 1 not found',
        });
        expect(mockCharactersService.createCharacter).toHaveBeenCalledOnce();
    });
    it('404 when creating character with non-existing class', async () => {
        mockCharactersService.createCharacter.mockRejectedValue(
            new ClassNotFoundError(2),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/characters',
            body: {
                name: 'my-name',
                classId: 1,
                raceId: 2,
            },
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'class with id 2 not found',
        });
        expect(mockCharactersService.createCharacter).toHaveBeenCalledOnce();
    });
    it('500 when characteristics not initialized', async () => {
        mockCharactersService.createCharacter.mockRejectedValue(
            new CharacteristicsNotInitializedError([]),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/characters',
            body: {
                name: 'my-name',
                classId: 1,
                raceId: 2,
            },
        });
        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({
            message:
                'Characteristics are not correctly initialized. Found the following: ',
        });
        expect(mockCharactersService.createCharacter).toHaveBeenCalledOnce();
    });
    it('500 when error while inserting character', async () => {
        const createCharacter: CreateCharacter = {
            userId: 'userId',
            name: 'my-name',
            classId: 1,
            raceId: 2,
        };
        mockCharactersService.createCharacter.mockRejectedValue(
            new CharacterInsertError(createCharacter),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/characters',
            body: {
                name: 'my-name',
                classId: 1,
                raceId: 2,
            },
        });
        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({
            message:
                'failed to insert character {"userId":"userId","name":"my-name","classId":1,"raceId":2}',
        });
        expect(mockCharactersService.createCharacter).toHaveBeenCalledOnce();
    });
    it('404 when user not found', async () => {
        mockCharactersService.createCharacter.mockRejectedValue(
            new UserNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/characters',
            body: {
                name: 'my-name',
                classId: 1,
                raceId: 2,
            },
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({ message: 'user userId not found' });
        expect(mockCharactersService.createCharacter).toHaveBeenCalledOnce();
    });
    it('400 when while creating character an invalid roll occur', async () => {
        mockCharactersService.createCharacter.mockRejectedValue(
            new NegativeAdditionalDicesError(-3),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/characters',
            body: {
                name: 'my-name',
                classId: 1,
                raceId: 2,
            },
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: 'Invalid negative value for field additionalDices: -3',
        });
        expect(mockCharactersService.createCharacter).toHaveBeenCalledOnce();
    });
});

describe('get /characters', () => {
    it('404 when user does not exist', async () => {
        mockCharactersService.findActiveByUserId.mockRejectedValue(
            new UserNotFoundError('user-id'),
        );
        const response = await app.inject({
            method: 'GET',
            url: 'characters',
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({ message: 'user user-id not found' });
    });
    it('404 when there is no active character for given userId', async () => {
        mockCharactersService.findActiveByUserId.mockRejectedValue(
            new ActiveCharacterNotFoundError('user-id'),
        );
        const response = await app.inject({
            method: 'GET',
            url: 'characters',
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'not found active character for user user-id',
        });
    });
    it('200', async () => {
        const character: Character = {
            id: 1,
            name: 'my-character',
            armor: 2,
            maxHealth: 11,
            actualHealth: 11,
            maxMana: 0,
            actualMana: 0,
            gold: 70,
            exp: 5,
            characteristicValues: [
                {
                    id: 1,
                    characterId: 1,
                    characteristicId: 1,
                    modifier: 0,
                    dices: 1,
                    merit: true,
                    characteristic: {
                        id: 1,
                        name: 'Agilità',
                        order: 0,
                    },
                },
                {
                    id: 2,
                    characterId: 1,
                    characteristicId: 2,
                    modifier: 0,
                    dices: 1,
                    merit: false,
                    characteristic: {
                        id: 2,
                        name: 'Coraggio',
                        order: 1,
                    },
                },
                {
                    id: 3,
                    characterId: 1,
                    characteristicId: 3,
                    modifier: 0,
                    dices: 1,
                    merit: false,
                    characteristic: {
                        id: 3,
                        name: 'Forza',
                        order: 2,
                    },
                },
                {
                    id: 4,
                    characterId: 1,
                    characteristicId: 4,
                    modifier: 0,
                    dices: 1,
                    merit: false,
                    characteristic: {
                        id: 4,
                        name: 'Intelligenza',
                        order: 3,
                    },
                },
                {
                    id: 5,
                    characterId: 1,
                    characteristicId: 5,
                    modifier: 0,
                    dices: 1,
                    merit: false,
                    characteristic: {
                        id: 5,
                        name: 'Magia',
                        order: 4,
                    },
                },
                {
                    id: 6,
                    characterId: 1,
                    characteristicId: 6,
                    modifier: 0,
                    dices: 1,
                    merit: false,
                    characteristic: {
                        id: 6,
                        name: 'Manualità',
                        order: 5,
                    },
                },
                {
                    id: 7,
                    characterId: 1,
                    characteristicId: 7,
                    modifier: 0,
                    dices: 1,
                    merit: false,
                    characteristic: {
                        id: 7,
                        name: 'Percezione',
                        order: 6,
                    },
                },
                {
                    id: 8,
                    characterId: 1,
                    characteristicId: 8,
                    modifier: 0,
                    dices: 1,
                    merit: false,
                    characteristic: {
                        id: 8,
                        name: 'Socialità',
                        order: 7,
                    },
                },
            ],
            classAbilities: [
                {
                    id: 1,
                    name: 'my-ability',
                    tag: null,
                    description: 'my-description',
                },
            ],
            race: { id: 1, name: 'human', health: 8, mana: 0, abilities: [] },
            class: {
                id: 1,
                name: 'warrior',
                healthModifier: 3,
                manaModifier: 0,
            },
            items: [
                {
                    id: 1,
                    characterId: 1,
                    name: 'sword',
                    description: 'a rusty sword',
                    value: 80,
                    quantity: 1,
                },
            ],
        };
        mockCharactersService.findActiveByUserId.mockResolvedValue(character);
        const response = await app.inject({
            method: 'GET',
            url: 'characters',
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual(character);
    });
});

describe('patch /characters', () => {
    it('404 when user does not exists', async () => {
        mockCharactersService.findActiveByUserId.mockRejectedValue(
            new UserNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'PATCH',
            url: '/characters',
            body: {},
        });
        expect(mockCharactersService.findActiveByUserId).toHaveBeenCalledOnce();
        expect(mockCharactersService.updateCharacter).toHaveBeenCalledTimes(0);
        expect(response.statusCode).toBe(404);
    });
    it('200 with empty update', async () => {
        mockCharactersService.findActiveByUserId.mockResolvedValue({});
        const response = await app.inject({
            method: 'PATCH',
            url: '/characters',
            body: {},
        });
        expect(mockCharactersService.findActiveByUserId).toHaveBeenCalledOnce();
        expect(mockCharactersService.updateCharacter).toHaveBeenCalledOnce();
        expect(response.statusCode).toBe(200);
    });
});

describe('delete /characters', () => {
    it('404 when user does not exists', async () => {
        mockCharactersService.findActiveByUserId.mockRejectedValue(
            new UserNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'DELETE',
            url: '/characters',
        });
        expect(mockCharactersService.findActiveByUserId).toHaveBeenCalledOnce();
        expect(mockCharactersService.deactivateCharacter).toHaveBeenCalledTimes(
            0,
        );
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({ message: 'user userId not found' });
    });
    it('404 when there is no active character', async () => {
        mockCharactersService.findActiveByUserId.mockRejectedValue(
            new ActiveCharacterNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'DELETE',
            url: '/characters',
        });
        expect(mockCharactersService.findActiveByUserId).toHaveBeenCalledOnce();
        expect(mockCharactersService.deactivateCharacter).toHaveBeenCalledTimes(
            0,
        );
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'not found active character for user userId',
        });
    });
    it('204', async () => {
        mockCharactersService.findActiveByUserId.mockResolvedValue({ id: 1 });
        const response = await app.inject({
            method: 'DELETE',
            url: '/characters',
        });
        expect(mockCharactersService.findActiveByUserId).toHaveBeenCalledOnce();
        expect(
            mockCharactersService.deactivateCharacter,
        ).toHaveBeenCalledOnce();
        expect(response.statusCode).toBe(204);
        expect(response.body).toBe('');
    });
});
