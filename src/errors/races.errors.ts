import { AppError } from './app.errors.js';

export class RaceNotFoundError extends AppError {
    constructor(raceId: number) {
        super(`race with id ${raceId} not found`, 404);
        this.name = 'RaceNotFoundError';
    }
}
