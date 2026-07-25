import { AppError } from './app.errors.js';

export class ClassNotFoundError extends AppError {
    constructor(classId: number) {
        super(`class with id ${classId} not found`, 404);
        this.name = 'ClassNotFoundError';
    }
}
