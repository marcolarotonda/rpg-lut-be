import type { Db } from '@/db/db.js';
import {
    type ClassVerbose,
    type ClassWithDoubleDicesAndAbilities,
    classes,
} from '@/db/schema/classes.js';
import { eq } from 'drizzle-orm';

export function createClassesRepo(db: Db) {
    return {
        findAll: async (): Promise<ClassWithDoubleDicesAndAbilities[]> => {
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

            return classes.map((cls) => mapClass(cls));
        },
        findById: async (
            classId: number,
        ): Promise<ClassWithDoubleDicesAndAbilities | undefined> => {
            const cls = await db.query.classes.findFirst({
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
                where: eq(classes.id, classId),
            });

            if (!cls) {
                return undefined;
            }

            return mapClass(cls);
        },
    };
}

function mapClass(cls: ClassVerbose) {
    return {
        ...cls,
        doubleDices: cls.doubleDices.map(
            ({ characteristic }) => characteristic,
        ),
        abilities: cls.abilities.map(({ ability }) => ability),
    };
}

export type ClassesRepo = ReturnType<typeof createClassesRepo>;
