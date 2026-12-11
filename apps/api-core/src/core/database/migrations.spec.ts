import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { MIGRATIONS_FOLDER } from './migrations.js';

describe('MIGRATIONS_FOLDER', () => {
  it('points to the drizzle migrations journal', () => {
    expect(existsSync(join(MIGRATIONS_FOLDER, 'meta', '_journal.json'))).toBe(
      true,
    );
  });
});
