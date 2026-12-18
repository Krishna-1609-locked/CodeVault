import test from 'node:test'
import assert from 'node:assert/strict'
import { samples, validateBackup, filterSnippets, type Filters } from '../src/data'

const defaults: Filters = { query: '', language: '', category: '', favorites: false, sort: 'newest' }
test('sample backups round-trip without losing data', () => {
  assert.deepEqual(validateBackup(JSON.parse(JSON.stringify(samples))), samples)
})
test('invalid and duplicate backups are rejected', () => {
  for (const value of [null, {}, [null], [{ ...samples[0], language: 'Unknown' }],
    [{ ...samples[0], createdAt: 'invalid' }], [samples[0], samples[0]],
    [{ ...samples[0], tags: [1] }]]) {
    assert.throws(() => validateBackup(value))
  }
})
test('search, language, category and favorites combine', () => {
  const found = filterSnippets(samples, { ...defaults, query: 'EVENTS', language: 'JavaScript', category: 'Utilities', favorites: true })
  assert.deepEqual(found.map(s => s.id), ['sample-1'])
  assert.equal(filterSnippets(samples, { ...defaults, query: 'events', language: 'Python' }).length, 0)
  assert.equal(filterSnippets(samples, { ...defaults, favorites: true }).length, 2)
})
test('sorting is chronological and does not mutate the library', () => {
  const original = samples.map(s => s.id)
  const newest = filterSnippets(samples, defaults)
  const oldest = filterSnippets(samples, { ...defaults, sort: 'oldest' })
  assert.deepEqual(oldest.map(s => s.id), newest.map(s => s.id).reverse())
  assert.deepEqual(samples.map(s => s.id), original)
})
