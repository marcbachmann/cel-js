import {describe, test} from 'node:test'
import assert from 'node:assert'
import {RE2JS} from 're2js'
import {Environment} from '../lib/index.js'

// Adapter wrapping re2js into the regexEngine contract: (pattern) => { test(input) }.
// CEL `matches` is an unanchored search, so we use matcher(input).find(), not RE2JS.matches().
const re2Engine = (pattern) => ({
  test: (input) => RE2JS.compile(pattern).matcher(input).find()
})

describe('string.matches with re2js regexEngine', () => {
  test('evaluates an RE2 inline-flag pattern (?i) that native RegExp rejects', () => {
    const env = new Environment({unlistedVariablesAreDyn: true, regexEngine: re2Engine})
    assert.strictEqual(env.evaluate('foo.matches("(?i)hello")', {foo: 'HELLO world'}), true)
  })

  test('returns false for a non-matching RE2 pattern', () => {
    const env = new Environment({unlistedVariablesAreDyn: true, regexEngine: re2Engine})
    assert.strictEqual(env.evaluate('foo.matches("(?i)hello")', {foo: 'goodbye'}), false)
  })

  test('native RegExp rejects (?i), showing the gap re2js closes', () => {
    const env = new Environment()
    assert.throws(
      () => env.evaluate('"HELLO".matches("(?i)hello")'),
      /invalid_regular_expression|Invalid regular expression/
    )
  })
})
