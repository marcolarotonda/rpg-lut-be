import racesRoutes from '@/routes/races.routes.js';
import type { FastifyInstance } from 'fastify';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { initApp } from '../utils/unit.test.utils.js';

let app: FastifyInstance;

const mockRaceService = {
    findAll: vi.fn(),
};

beforeAll(async () => {
    app = initApp({ racesService: mockRaceService }, racesRoutes);
    await app.ready();
});

beforeEach(async () => {
    vi.clearAllMocks();
});

describe('races', () => {
    it('200', async () => {
        mockRaceService.findAll.mockResolvedValue([
            {
                id: 1,
                name: 'elfo',
                health: 8,
                mana: 2,
                abilities: [],
                modifiers: [],
            },
        ]);
        const response = await app.inject({
            method: 'GET',
            url: '/races',
        });
        expect(response.statusCode).toBe(200);
        expect(JSON.parse(response.body)).toHaveLength(1);
        expect(mockRaceService.findAll).toHaveBeenCalledOnce();
    });
    it('200 with empty races list', async () => {
        mockRaceService.findAll.mockResolvedValue([]);
        const response = await app.inject({
            method: 'GET',
            url: '/races',
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual([]);
        expect(mockRaceService.findAll).toHaveBeenCalledOnce();
    });
    it('500 when server error', async () => {
        mockRaceService.findAll.mockRejectedValue(new Error());
        const response = await app.inject({
            method: 'GET',
            url: '/races',
        });
        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({ message: 'Internal server error' });
        expect(mockRaceService.findAll).toHaveBeenCalledOnce();
    });
});
