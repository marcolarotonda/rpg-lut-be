import type { Db } from '@/db/db.js';
import {
    type CharacteristicValuesInsert,
    characteristicValues,
} from '@/db/schema/characteristic-values.js';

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
    };
}

export type characteristicValuesRepo = ReturnType<
    typeof createCharacteristicValuesRepo
>;
