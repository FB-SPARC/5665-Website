import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogFamily } from '../src/lib/award-catalog-family.ts';

test('catalog refresh maps only supported trophy families and records exact seasons', () => {
  assert.deepEqual(catalogFamily('2027 Judged Trophy - Regional Events'), { family: 'judged-regional', season: 2027 });
  assert.deepEqual(catalogFamily('Judged Trophy - District Championship'), { family: 'judged-district-championship', season: null });
  assert.deepEqual(catalogFamily('FIRST® Impact Award - Regional'), { family: 'impact-regional', season: null });
  assert.equal(catalogFamily('FIRST Pin'), null);
  assert.equal(catalogFamily('A completely new unsupported trophy'), null);
});
