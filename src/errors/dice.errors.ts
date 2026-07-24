import { AppError } from './app.errors.js';

export class NegativeAdditionalDicesError extends AppError {
    constructor(additionalDices: number) {
        super(
            `Invalid negative value for field additionalDices: ${additionalDices}`,
            400,
        );
        this.name = 'NegativeAdditionalDicesError';
    }
}
