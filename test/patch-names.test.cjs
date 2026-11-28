'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { nextVersion } = require('../tools/prepare-patch.cjs');

test('fixes advance the lowercase suffix; features start a new numeric release', () => {
  for (const [previous, kind, expected] of [
    ['1.9.2','fix','1.9.2a'], ['1.9.2a','fix','1.9.2b'], ['1.9.2y','fix','1.9.2z'],
    ['1.9.2z','fix','1.9.2aa'], ['1.9.2b','feature','1.9.3'], ['1.9.9','feature','1.9.10'],
  ]) assert.equal(nextVersion(previous, kind), expected);
  assert.throws(() => nextVersion('1.9.2','other'));
});
