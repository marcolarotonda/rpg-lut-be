import { AppError } from './app.errors.js';

export class NegativeDicesError extends AppError {
    constructor(dices: number) {
        super(`Invalid negative value for field dices: ${dices}`, 400);
        this.name = 'NegativeDicesError';
    }
}
