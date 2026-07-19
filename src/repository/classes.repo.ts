import type { Db } from '@/db/db.js';
import type { Class } from '@/db/schema/classes.js';

export function createClassesRepo(db: Db) {
    return {
        findAll: async (): Promise<Class[]> => {
            const classes = await db.query.classes.findMany({
                with: {
                    doubleDices: {
                        with: {
                            characteristic: true,
                        },
                    },
                    abilities: {
                        with: {
                            ability: true,
                        },
                    },
                },
            });

            return classes.map(({ doubleDices, abilities, ...classData }) => ({
                ...classData,
                abilities: abilities.map(({ ability }) => ability),
                doubleDices: doubleDices.map(
                    ({ characteristic }) => characteristic,
                ),
            }));
        },
    };
}

export type ClassesRepo = ReturnType<typeof createClassesRepo>;
