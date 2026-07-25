import classesRoutes from '@/routes/classes.routes.js';
import type { FastifyInstance } from 'fastify';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { initApp } from '../utils/unit.test.utils.js';

let app: FastifyInstance;

const mockClassesService = {
    findAll: vi.fn(),
    findById: vi.fn(),
};

beforeAll(async () => {
    app = initApp({ classesService: mockClassesService }, classesRoutes);
    await app.ready();
});

beforeEach(async () => {
    vi.clearAllMocks();
});

describe('classes', () => {
    it('200', async () => {
        mockClassesService.findAll.mockResolvedValue([
            {
                id: 1,
                name: 'ladro',
                healthModifier: 2,
                manaModifier: 1,
                doubleDices: [],
                abilities: [],
            },
        ]);
        const response = await app.inject({
            method: 'GET',
            url: '/classes',
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toHaveLength(1);
        expect(mockClassesService.findAll).toHaveBeenCalledOnce();
    });
    it('200 with empty classes', async () => {
        mockClassesService.findAll.mockResolvedValue([]);
        const response = await app.inject({
            method: 'GET',
            url: '/classes',
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual([]);
        expect(mockClassesService.findAll).toHaveBeenCalledOnce();
    });
    it('500', async () => {
        mockClassesService.findAll.mockRejectedValue(new Error());
        const response = await app.inject({
            method: 'GET',
            url: '/classes',
        });
        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({ message: 'Internal server error' });
        expect(mockClassesService.findAll).toHaveBeenCalledOnce();
    });
});
