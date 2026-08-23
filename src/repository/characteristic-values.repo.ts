import type { Db } from '@/db/db.js';
import {
    type CharacteristicValuesInsert,
    characteristicValues,
} from '@/db/schema/characteristic-values.js';
import type {
    CharacteristicValueUpdateBody,
    CharacteristicValueUpdateKey,
} from '@/service/characteristic-values.service.js';
import { and, eq } from 'drizzle-orm';

export function createCharacteristicValuesRepo(db: Db) {
    return {
        insertAll: async (
            values: CharacteristicValuesInsert[],
            tx: Db = db,
        ): Promise<{ characteristicValueId: number }[]> => {
            return await tx
                .insert(characteristicValues)
                .values(values)
                .returning({ characteristicValueId: characteristicValues.id });
        },
        update: async (
            key: CharacteristicValueUpdateKey,
            body: CharacteristicValueUpdateBody,
        ): Promise<void> => {
            await db
                .update(characteristicValues)
                .set(body)
                .where(
                    and(
                        eq(characteristicValues.characterId, key.characterId),
                        eq(
                            characteristicValues.characteristicId,
                            key.characteristicId,
                        ),
                    ),
                );
        },
    };
}

export type CharacteristicValuesRepo = ReturnType<
    typeof createCharacteristicValuesRepo
>;
