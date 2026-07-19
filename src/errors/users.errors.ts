export class UserAlreadyRegisteredError extends Error {
    constructor(userId: string) {
        super(`user ${userId} already registered`);
        this.name = 'UserAlreadyRegisteredError';
    }
}

export class UserNotFoundError extends Error {
    constructor(userId: string) {
        super(`user ${userId} not found`);
        this.name = 'UserNotFoundError';
    }
}

export class UserInsertError extends Error {
    constructor(userId: string) {
        super(`error while inserting user ${userId}`);
        this.name = 'UserInsertError';
    }
}
