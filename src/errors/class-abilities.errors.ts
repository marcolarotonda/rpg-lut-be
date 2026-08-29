import { AppError } from './app.errors.js';

export class ClassAbilityNotFound extends AppError {
    constructor(classId: number) {
        super(`not found any class ability for class ${classId}`, 404);
        this.name = 'ClassAbilityNotFound';
    }
}
