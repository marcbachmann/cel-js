#!/usr/bin/env node
/* eslint-disable no-console */

// Example: using an RE2-compatible regex engine for CEL `string.matches()`.
//
// cel-js has zero runtime dependencies and uses native `RegExp` by default,
// which is NOT RE2-compatible — it rejects RE2 syntax such as the inline
// case-insensitive flag `(?i)`. By supplying a `regexEngine` adapter (here
// around the optional `re2js` package), `matches` gains full RE2 support.
//
// Run: npm install --save-dev re2js && node examples/re2-matches.js

import {RE2JS} from 're2js'
import {Environment} from '../lib/index.js'

// The regexEngine contract: (pattern) => { test(input): boolean }.
// CEL `matches` is an unanchored search, so use matcher(input).find().
const re2Engine = (pattern) => ({
  test: (input) => RE2JS.compile(pattern).matcher(input).find()
})

const env = new Environment({unlistedVariablesAreDyn: true, regexEngine: re2Engine})

console.log('RE2 matches() example (via re2js)\n')

// (?i) is RE2 syntax that native RegExp rejects with a syntax error.
console.log(
  'foo.matches("(?i)hello") with foo="HELLO world":',
  env.evaluate('foo.matches("(?i)hello")', {foo: 'HELLO world'})
) // true

console.log(
  'foo.matches("(?i)hello") with foo="goodbye":  ',
  env.evaluate('foo.matches("(?i)hello")', {foo: 'goodbye'})
) // false

// For contrast, the default engine (native RegExp) throws on the same pattern:
try {
  new Environment().evaluate('"HELLO".matches("(?i)hello")')
} catch (err) {
  console.log('\nDefault native RegExp engine rejects "(?i)hello":', err.message)
}
