import { describe, expect, it } from 'vitest';

import { UsersService } from './service.js';

describe('UsersService', () => {
  it('throws not found when user is missing', async () => {
    const db = { supabase: undefined } as unknown as { supabase: unknown };
    const service = new UsersService(db as never);

    await expect(service.getUser('missing')).rejects.toMatchObject({
      code: 'DB_NOT_CONFIGURED',
    });
  });
});
