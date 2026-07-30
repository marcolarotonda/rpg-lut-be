import type { CreateCharacter } from '@/db/index.js';
import { CharacteristicsNotInitializedError } from '@/errors/characteristics.errors.js';
import {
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
    it('400 when while createing character an invalid roll occur', async () => {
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
