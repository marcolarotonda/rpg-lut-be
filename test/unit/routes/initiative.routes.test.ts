import { CharacteristicValueNotFoundError } from '@/errors/characteristic-values.errors.js';
import initiativeRoutes from '@/routes/initiative.routes.js';
import type { FastifyInstance } from 'fastify';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { initApp } from '../utils/unit.test.utils.js';

let app: FastifyInstance;

const mockInitiativeService = {
    retrieve: vi.fn(),
    calculate: vi.fn(),
    calculateFromRequest: vi.fn(),
    delete: vi.fn(),
    update: vi.fn(),
};

beforeAll(async () => {
    app = initApp(
        { initiativeService: mockInitiativeService },
        initiativeRoutes,
    );
    await app.ready();
});

beforeEach(() => {
    vi.clearAllMocks();
});

describe('get /initiative', () => {
    it('200 returns the stored initiative order', async () => {
        const initiative = [
            { id: 1, combatant: 'Aragorn', value: 9, order: 0 },
            { id: 2, combatant: 'Legolas', value: 4, order: 1 },
        ];
        mockInitiativeService.retrieve.mockResolvedValue(initiative);

        const response = await app.inject({
            method: 'GET',
            url: '/initiative',
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual(initiative);
        expect(mockInitiativeService.retrieve).toHaveBeenCalledOnce();
    });

    it('200 returns an empty array when no initiative has been stored', async () => {
        mockInitiativeService.retrieve.mockResolvedValue([]);

        const response = await app.inject({
            method: 'GET',
            url: '/initiative',
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual([]);
    });
});

describe('post /initiative', () => {
    it('200 returns the calculated initiative order', async () => {
        const initiative = [
            { id: 1, combatant: 'Aragorn', value: 9, order: 0 },
            { id: 2, combatant: 'Legolas', value: 4, order: 1 },
        ];
        mockInitiativeService.calculate.mockResolvedValue(initiative);

        const response = await app.inject({
            method: 'POST',
            url: '/initiative',
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual(initiative);
        expect(mockInitiativeService.calculate).toHaveBeenCalledOnce();
    });

    it('404 when a character has no Coraggio value set', async () => {
        mockInitiativeService.calculate.mockRejectedValue(
            new CharacteristicValueNotFoundError('Coraggio', 1),
        );

        const response = await app.inject({
            method: 'POST',
            url: '/initiative',
        });

        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'characteristic value Coraggio not set for character 1',
        });
        expect(mockInitiativeService.calculate).toHaveBeenCalledOnce();
    });
});

describe('delete /initiative', () => {
    it('204 clears the stored initiative', async () => {
        mockInitiativeService.delete.mockResolvedValue(undefined);

        const response = await app.inject({
            method: 'DELETE',
            url: '/initiative',
        });

        expect(response.statusCode).toBe(204);
        expect(response.body).toBe('');
        expect(mockInitiativeService.delete).toHaveBeenCalledOnce();
    });
});

describe('patch /initiative/:id', () => {
    it('204 updates the value of an initiative item', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/initiative/1',
            body: { value: 8 },
        });

        expect(response.statusCode).toBe(204);
        expect(mockInitiativeService.update).toHaveBeenCalledWith(1, {
            value: 8,
        });
    });

    it('204 updates the order of an initiative item', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/initiative/1',
            body: { order: 2 },
        });

        expect(response.statusCode).toBe(204);
        expect(mockInitiativeService.update).toHaveBeenCalledWith(1, {
            order: 2,
        });
    });

    it('204 updates the name of an initiative item', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/initiative/1',
            body: { name: 'Goblin' },
        });

        expect(response.statusCode).toBe(204);
        expect(mockInitiativeService.update).toHaveBeenCalledWith(1, {
            name: 'Goblin',
        });
    });

    it('400 when both value and order are provided', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/initiative/1',
            body: { value: 8, order: 2 },
        });

        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message:
                'Ambiguous update: specify either value or order, not both',
        });
        expect(mockInitiativeService.update).not.toHaveBeenCalled();
    });

    it('400 when the id param is not a number', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/initiative/abc',
            body: { value: 8 },
        });

        expect(response.statusCode).toBe(400);
        expect(mockInitiativeService.update).not.toHaveBeenCalled();
    });
});

describe('post /initiative/add', () => {
    it('200 returns the initiative computed from the request body', async () => {
        const body = { name: 'Goblin', quantity: 2 };
        const initiative = [
            { id: 1, combatant: 'Goblin', value: 6, order: 0 },
            { id: 2, combatant: 'Goblin', value: 3, order: 1 },
        ];
        mockInitiativeService.calculateFromRequest.mockReturnValue(initiative);

        const response = await app.inject({
            method: 'POST',
            url: '/initiative/add',
            body,
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual(initiative);
        expect(mockInitiativeService.calculateFromRequest).toHaveBeenCalledWith(
            body,
        );
    });

    it('400 when the request body is an array', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/initiative/add',
            body: [{ name: 'Goblin' }],
        });

        expect(response.statusCode).toBe(400);
        expect(
            mockInitiativeService.calculateFromRequest,
        ).not.toHaveBeenCalled();
    });

    it('400 when the request body is missing name', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/initiative/add',
            body: { quantity: 2 },
        });

        expect(response.statusCode).toBe(400);
        expect(
            mockInitiativeService.calculateFromRequest,
        ).not.toHaveBeenCalled();
    });
});
