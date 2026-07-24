import type { ItemsInsert } from '@/db/schema/items.js';

import { AppError } from './app.errors.js';

export class ItemsInsertError extends AppError {
    constructor(item: ItemsInsert) {
        super(`failed to insert item: ${item}`, 500);
        this.name = 'ItemsInsertError';
    }
}

export class UnauthorizedItemsInsertError extends AppError {
    constructor(item: ItemsInsert, userId: string) {
        super(`unathorized to insert item ${item} for user ${userId}`, 401);
        this.name = '';
    }
}
