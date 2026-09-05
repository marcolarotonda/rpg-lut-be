import { AppError } from './app.errors.js';

export class CharacteristicValueNotFoundError extends AppError {
    constructor(name: string, characterId: number) {
        super(
            `characteristic value ${name} not set for character ${characterId}`,
            404,
        );
        this.name = 'CharacteristicValueNotFoundError';
    }
}
