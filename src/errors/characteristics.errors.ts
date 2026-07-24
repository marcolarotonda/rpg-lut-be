import type { Characteristic } from '@/db/schema/characteristics.js';

import { AppError } from './app.errors.js';

export class CharacteristicsNotInitializedError extends AppError {
    constructor(found: Characteristic[]) {
        super(
            `Characteristics are not correctly initialized. Found the following: ${found}`,
            500,
        );
        this.name = 'CharacteristicsNotInitializedError';
    }
}
