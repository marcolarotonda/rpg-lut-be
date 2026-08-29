import { ActiveCharacterNotFoundError } from '@/errors/characters.errors.js';
import { ClassAbilityIncompatibleWithClass } from '@/errors/class-class-abilities.errors.js';
import { UserNotFoundError } from '@/errors/users.errors.js';
import characterClassAbilitiesRoutes from '@/routes/character-class-abilities.routes.js';
import type { FastifyInstance } from 'fastify';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { initApp } from '../utils/unit.test.utils.js';

let app: FastifyInstance;

const mockCharacterClassAbilitiesService = {
    addClassAbilityToCharacter: vi.fn(),
    deleteClassAbilityFromCharacter: vi.fn(),
};

beforeAll(async () => {
    app = initApp(
        { characterClassAbilitiesService: mockCharacterClassAbilitiesService },
        characterClassAbilitiesRoutes,
        {
            userId: 'userId',
            email: 'test@email.com',
            roles: ['user'],
        },
    );
    await app.ready();
});

beforeEach(() => {
    vi.clearAllMocks();
});

describe('post character-class-abilities', () => {
    it('201', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/character-class-abilities',
            body: { classAbilityId: 1 },
        });
        expect(response.statusCode).toBe(201);
        expect(
            mockCharacterClassAbilitiesService.addClassAbilityToCharacter,
        ).toHaveBeenCalledOnce();
    });
    it('400 when missing classAbilityId', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/character-class-abilities',
            body: {},
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: "body must have required property 'classAbilityId'",
        });
        expect(
            mockCharacterClassAbilitiesService.addClassAbilityToCharacter,
        ).toHaveBeenCalledTimes(0);
    });
    it('404 when not found active character for userId', async () => {
        mockCharacterClassAbilitiesService.addClassAbilityToCharacter.mockRejectedValue(
            new ActiveCharacterNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/character-class-abilities',
            body: { classAbilityId: 1 },
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'not found active character for user userId',
        });
        expect(
            mockCharacterClassAbilitiesService.addClassAbilityToCharacter,
        ).toHaveBeenCalledOnce();
    });
    it('404 when userId does not exist', async () => {
        mockCharacterClassAbilitiesService.addClassAbilityToCharacter.mockRejectedValue(
            new UserNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/character-class-abilities',
            body: { classAbilityId: 1 },
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'user userId not found',
        });
        expect(
            mockCharacterClassAbilitiesService.addClassAbilityToCharacter,
        ).toHaveBeenCalledOnce();
    });
    it('409 when class cannot acquire ability', async () => {
        mockCharacterClassAbilitiesService.addClassAbilityToCharacter.mockRejectedValue(
            new ClassAbilityIncompatibleWithClass(1, 2),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/character-class-abilities',
            body: { classAbilityId: 2 },
        });
        expect(response.statusCode).toBe(409);
        expect(response.json()).toEqual({
            message: 'class 1 could not acquire ability 2',
        });
        expect(
            mockCharacterClassAbilitiesService.addClassAbilityToCharacter,
        ).toHaveBeenCalledOnce();
    });
    it('500', async () => {
        mockCharacterClassAbilitiesService.addClassAbilityToCharacter.mockRejectedValue(
            new Error(),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/character-class-abilities',
            body: { classAbilityId: 1 },
        });
        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({ message: 'Internal server error' });
        expect(
            mockCharacterClassAbilitiesService.addClassAbilityToCharacter,
        ).toHaveBeenCalledOnce();
    });
});

describe('delete character-class-abilities', () => {
    it('204', async () => {
        const response = await app.inject({
            method: 'DELETE',
            url: '/character-class-abilities',
            body: { classAbilityId: 1 },
        });
        expect(response.statusCode).toBe(204);
        expect(
            mockCharacterClassAbilitiesService.deleteClassAbilityFromCharacter,
        ).toHaveBeenCalledOnce();
    });
    it('400 when missing classAbilityId', async () => {
        const response = await app.inject({
            method: 'DELETE',
            url: '/character-class-abilities',
            body: {},
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: "body must have required property 'classAbilityId'",
        });
        expect(
            mockCharacterClassAbilitiesService.deleteClassAbilityFromCharacter,
        ).toHaveBeenCalledTimes(0);
    });
    it('404 when not found active character for userId', async () => {
        mockCharacterClassAbilitiesService.deleteClassAbilityFromCharacter.mockRejectedValue(
            new ActiveCharacterNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'DELETE',
            url: '/character-class-abilities',
            body: { classAbilityId: 1 },
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'not found active character for user userId',
        });
        expect(
            mockCharacterClassAbilitiesService.deleteClassAbilityFromCharacter,
        ).toHaveBeenCalledOnce();
    });
    it('404 when userId does not exist', async () => {
        mockCharacterClassAbilitiesService.deleteClassAbilityFromCharacter.mockRejectedValue(
            new UserNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'DELETE',
            url: '/character-class-abilities',
            body: { classAbilityId: 1 },
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'user userId not found',
        });
        expect(
            mockCharacterClassAbilitiesService.deleteClassAbilityFromCharacter,
        ).toHaveBeenCalledOnce();
    });
    it('500', async () => {
        mockCharacterClassAbilitiesService.deleteClassAbilityFromCharacter.mockRejectedValue(
            new Error(),
        );
        const response = await app.inject({
            method: 'DELETE',
            url: '/character-class-abilities',
            body: { classAbilityId: 1 },
        });
        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({ message: 'Internal server error' });
        expect(
            mockCharacterClassAbilitiesService.deleteClassAbilityFromCharacter,
        ).toHaveBeenCalledOnce();
    });
});
