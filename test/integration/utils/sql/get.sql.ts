import fs from 'node:fs/promises';

const truncate = await fs.readFile(
    'test/integration/utils/sql/truncate.sql',
    'utf8',
);
const seedCharacteristics = await fs.readFile(
    'test/integration/utils/sql/seed.characteristics.sql',
    'utf8',
);

export default { truncate, seedCharacteristics };
