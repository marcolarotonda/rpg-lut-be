import { UnauthorizedOperationError } from '@/errors/app.errors.js';
import { ItemNotFoundError, ItemsInsertError } from '@/errors/items.errors.js';
import itemsRoute from '@/routes/items.routes.js';
import type { FastifyInstance } from 'fastify';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { initApp } from '../utils/unit.test.utils.js';

let app: FastifyInstance;

const mockItemsService = {
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
};

beforeAll(async () => {
    app = initApp({ itemsService: mockItemsService }, itemsRoute, {
        userId: 'userId',
        email: 'test@email.com',
        roles: ['user'],
    });
    await app.ready();
});

beforeEach(async () => {
    vi.clearAllMocks();
});

describe('items', () => {
    it('201', async () => {
        mockItemsService.insert.mockResolvedValue({ itemId: 1 });
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: {
                name: 'sword',
                characterId: 2,
                description: 'a beautiful sword',
                quantity: 1,
                value: 100,
            },
        });
        expect(response.statusCode).toBe(201);
        expect(response.json()).toEqual({ itemId: 1 });
        expect(mockItemsService.insert).toHaveBeenCalledOnce();
    });
    it('400 when missing item.name', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: {
                characterId: 2,
                description: 'a beautiful sword',
                quantity: 1,
                value: 100,
            },
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: "body must have required property 'name'",
        });
        expect(mockItemsService.insert).toHaveBeenCalledTimes(0);
    });
    it('400 when missing item.characterId', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: {
                name: 'sword',
                description: 'a beautiful sword',
                quantity: 1,
                value: 100,
            },
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: "body must have required property 'characterId'",
        });
        expect(mockItemsService.insert).toHaveBeenCalledTimes(0);
    });
    it('201 when missing item.description', async () => {
        mockItemsService.insert.mockResolvedValue({ itemId: 1 });
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: {
                name: 'sword',
                characterId: 2,
                quantity: 1,
                value: 100,
            },
        });
        expect(response.statusCode).toBe(201);
        expect(response.json()).toEqual({ itemId: 1 });
        expect(mockItemsService.insert).toHaveBeenCalledOnce();
    });
    it('201 when missing item.quantity', async () => {
        mockItemsService.insert.mockResolvedValue({ itemId: 1 });
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: {
                name: 'sword',
                characterId: 2,
                description: 'a beautiful sword',
                value: 100,
            },
        });
        expect(response.statusCode).toBe(201);
        expect(response.json()).toEqual({ itemId: 1 });
        expect(mockItemsService.insert).toHaveBeenCalledOnce();
    });
    it('201 when missing item.value', async () => {
        mockItemsService.insert.mockResolvedValue({ itemId: 1 });
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: {
                name: 'sword',
                characterId: 2,
                description: 'a beautiful sword',
                quantity: 1,
            },
        });
        expect(response.statusCode).toBe(201);
        expect(response.json()).toEqual({ itemId: 1 });
        expect(mockItemsService.insert).toHaveBeenCalledOnce();
    });
    it('400 when item.quantity < 1', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: {
                name: 'sword',
                characterId: 2,
                description: 'a beautiful sword',
                quantity: 0,
                value: 100,
            },
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: 'body/quantity must be >= 1',
        });
        expect(mockItemsService.insert).toHaveBeenCalledTimes(0);
    });
    it('400 when item.value < 0', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: {
                name: 'sword',
                characterId: 2,
                description: 'a beautiful sword',
                quantity: 1,
                value: -1,
            },
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: 'body/value must be >= 0',
        });
        expect(mockItemsService.insert).toHaveBeenCalledTimes(0);
    });
    it('403 when unauthorized items insert', async () => {
        const item = {
            name: 'sword',
            characterId: 2,
        };
        mockItemsService.insert.mockRejectedValue(
            new UnauthorizedOperationError('ItemInsert', 'userId'),
        );
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: item,
        });
        expect(response.statusCode).toBe(403);
        expect(response.json()).toEqual({
            message: 'Unauthorized ItemInsert for user userId',
        });
        expect(mockItemsService.insert).toHaveBeenCalledOnce();
    });
    it('500 when error while inserting item', async () => {
        const item = {
            name: 'sword',
            characterId: 2,
        };
        mockItemsService.insert.mockRejectedValue(new ItemsInsertError(item));
        const response = await app.inject({
            method: 'POST',
            url: '/items',
            body: item,
        });
        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({
            message: 'failed to insert item: {"name":"sword","characterId":2}',
        });
        expect(mockItemsService.insert).toHaveBeenCalledOnce();
    });
});

describe('patch /items', () => {
    it('400 when empty update', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/items/1',
            body: {},
        });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: 'body must NOT have fewer than 1 properties',
        });
        expect(mockItemsService.update).toHaveBeenCalledTimes(0);
    });
    it('200 when updating name', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/items/1',
            body: { name: 'new-name' },
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ message: 'updated' });
        expect(mockItemsService.update).toHaveBeenCalledOnce();
    });
    it('200 when updating description', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/items/1',
            body: { description: 'new-desc' },
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ message: 'updated' });
        expect(mockItemsService.update).toHaveBeenCalledOnce();
    });
    it('200 when updating quantity', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/items/1',
            body: { quantity: 5 },
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ message: 'updated' });
        expect(mockItemsService.update).toHaveBeenCalledOnce();
    });
    it('200 when updating value', async () => {
        const response = await app.inject({
            method: 'PATCH',
            url: '/items/1',
            body: { value: 220 },
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ message: 'updated' });
        expect(mockItemsService.update).toHaveBeenCalledOnce();
    });
    it('404 when item not found', async () => {
        mockItemsService.update.mockRejectedValue(new ItemNotFoundError(1));
        const response = await app.inject({
            method: 'PATCH',
            url: '/items/1',
            body: { name: 'new-name' },
        });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({
            message: 'not found item with id 1',
        });
        expect(mockItemsService.update).toHaveBeenCalledOnce();
    });
    it('403 when unauthorized patch', async () => {
        mockItemsService.update.mockRejectedValue(
            new UnauthorizedOperationError('ItemUpdate', 'userId'),
        );
        const response = await app.inject({
            method: 'PATCH',
            url: '/items/1',
            body: { name: 'new-name' },
        });
        expect(response.statusCode).toBe(403);
        expect(response.json()).toEqual({
            message: 'Unauthorized ItemUpdate for user userId',
        });
        expect(mockItemsService.update).toHaveBeenCalledOnce();
    });
});

describe('delete /items/:itemId', () => {
    it('204', async () => {
        const response = await app.inject({
            method: 'DELETE',
            url: '/items/1',
        });
        expect(response.statusCode).toBe(204);
        expect(mockItemsService.delete).toHaveBeenCalledOnce();
    });
    it('404 when item not found', async () => {
        mockItemsService.delete.mockRejectedValue(new ItemNotFoundError(1));
        const response = await app.inject({
            method: 'DELETE',
            url: '/items/1',
        });
        expect(response.statusCode).toBe(404);
        expect(mockItemsService.delete).toHaveBeenCalledOnce();
        expect(response.json()).toEqual({
            message: 'not found item with id 1',
        });
    });
    it('403 when unauthorized delete', async () => {
        mockItemsService.delete.mockRejectedValue(
            new UnauthorizedOperationError('ItemDelete', 'userId'),
        );
        const response = await app.inject({
            method: 'DELETE',
            url: '/items/1',
        });
        expect(response.statusCode).toBe(403);
        expect(mockItemsService.delete).toHaveBeenCalledOnce();
        expect(response.json()).toEqual({
            message: 'Unauthorized ItemDelete for user userId',
        });
    });
});
