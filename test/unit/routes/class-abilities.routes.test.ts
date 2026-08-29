import classAbilitiesRoutes from '@/routes/class-abilities.routes.js';
import type { FastifyInstance } from 'fastify';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { initApp } from '../utils/unit.test.utils.js';

let app: FastifyInstance;

const mockClassAbilitiesService = {
    findByClassId: vi.fn(),
};

beforeAll(async () => {
    app = initApp(
        { classAbilitiesService: mockClassAbilitiesService },
        classAbilitiesRoutes,
    );
    await app.ready();
});

beforeEach(() => {
    vi.clearAllMocks();
});

describe('get class-abilities', () => {
    it('200', async () => {
        mockClassAbilitiesService.findByClassId.mockResolvedValue([
            {
                id: 1,
                name: 'ability',
                description: 'description',
                tag: null,
            },
        ]);
        const response = await app.inject({
            method: 'GET',
            url: '/class-abilities?classId=1',
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual([
            {
                id: 1,
                name: 'ability',
                description: 'description',
                tag: null,
            },
        ]);
        expect(mockClassAbilitiesService.findByClassId).toHaveBeenCalledWith(1);
    });
    it('400 when missing classId', async () => {
        const response = await app.inject({
            method: 'GET',
            url: '/class-abilities',
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: "querystring must have required property 'classId'",
        });
        expect(mockClassAbilitiesService.findByClassId).toHaveBeenCalledTimes(
            0,
        );
    });
    it('404 when not found abilities for classId', async () => {
        mockClassAbilitiesService.findByClassId.mockResolvedValue(null);
        const response = await app.inject({
            method: 'GET',
            url: '/class-abilities?classId=1',
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'not found any class ability for class 1',
        });
        expect(mockClassAbilitiesService.findByClassId).toHaveBeenCalledOnce();
    });
    it('500 when server error', async () => {
        mockClassAbilitiesService.findByClassId.mockRejectedValue(new Error());
        const response = await app.inject({
            method: 'GET',
            url: '/class-abilities?classId=1',
        });
        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({ message: 'Internal server error' });
        expect(mockClassAbilitiesService.findByClassId).toHaveBeenCalledOnce();
    });
});
