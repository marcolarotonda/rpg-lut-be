import type { CreateCharacter } from '@/db/schema/characters.js';

import { AppError } from './app.errors.js';

export class CharacterAlreadyExistsError extends AppError {
    constructor(userId: string, name: string) {
        super(
            `character with name ${name} and userId ${userId} already exists`,
            409,
        );
        this.name = 'CharacterAlreadyExistsError';
    }
}

export class CharacterInsertError extends AppError {
    constructor(input: CreateCharacter) {
        super(`failed to insert character ${JSON.stringify(input)}`, 500);
        this.name = 'CharacterInsertError';
    }
}
