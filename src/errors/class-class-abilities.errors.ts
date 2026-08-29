import { AppError } from './app.errors.js';

export class ClassAbilityIncompatibleWithClass extends AppError {
    constructor(classId: number, classAbilityId: number) {
        super(
            `class ${classId} could not acquire ability ${classAbilityId}`,
            409,
        );
        this.name = 'ClassAbilityIncompatibleWithClass';
    }
}
