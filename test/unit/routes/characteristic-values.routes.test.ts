import { ActiveCharacterNotFoundError } from '@/errors/characters.errors.js';
import { UserNotFoundError } from '@/errors/users.errors.js';
import characteristicValuesRoutes from '@/routes/characteristic-values.routes.js';
import type { FastifyInstance } from 'fastify';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { initApp } from '../utils/unit.test.utils.js';

let app: FastifyInstance;

const mockCvService = {
    updateValue: vi.fn(),
};

beforeAll(async () => {
    app = initApp(
        { characteristicValuesService: mockCvService },
        characteristicValuesRoutes,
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

describe('patch characteristic-values', () => {
    it('204', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/characteristic-values',
            body: {
                characteristicId: 1,
                modifier: 2,
                url: '/characteristic-values',
            },
        });
        expect(response.statusCode).toBe(204);
        expect(mockCvService.updateValue).toHaveBeenCalledOnce();
    });
    it('400 when no field to update', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/characteristic-values',
            body: { characteristicId: 1 },
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message:
                'At least one of modifier, dices or merit must be provided',
        });
        expect(mockCvService.updateValue).toHaveBeenCalledTimes(0);
    });
    it('404 when userId does not exist', async () => {
        mockCvService.updateValue.mockRejectedValue(
            new UserNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'PATCH',
            url: '/characteristic-values',
            body: {
                characteristicId: 1,
                modifier: 2,
                url: '/characteristic-values',
            },
        });
        expect(response.statusCode).toBe(404);
        expect(mockCvService.updateValue).toHaveBeenCalledOnce();
    });
    it('404 when not found active character for userId', async () => {
        mockCvService.updateValue.mockRejectedValue(
            new ActiveCharacterNotFoundError('userId'),
        );
        const response = await app.inject({
            method: 'PATCH',
            url: '/characteristic-values',
            body: {
                characteristicId: 1,
                modifier: 2,
                url: '/characteristic-values',
            },
        });
        expect(response.statusCode).toBe(404);
        expect(mockCvService.updateValue).toHaveBeenCalledOnce();
    });
});
