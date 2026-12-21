import {describe, test, afterEach} from 'node:test'
import {useRegExpEngine} from '../lib/index.js'
import {assert, expectEval, expectEvalThrows} from './helpers.js'

describe('useRegExpEngine', () => {
  afterEach(() => useRegExpEngine(null))

  test('should use the given compile function for string.matches()', () => {
    const sources = []
    useRegExpEngine((source) => {
      sources.push(source)
      return new RegExp(source)
    })

    expectEval('"hello".matches("^h.*o$")', true)
    expectEval('"hello".matches("^x")', false)
    assert.deepStrictEqual(sources, ['^h.*o$', '^x'])
  })

  test('should pass the text to the compiled pattern', () => {
    const texts = []
    useRegExpEngine(() => ({
      test(text) {
        texts.push(text)
        return true
      }
    }))

    expectEval('s.matches("anything")', true, {s: 'some text'})
    assert.deepStrictEqual(texts, ['some text'])
  })

  test('should keep a pathological pattern off the default engine', () => {
    const sources = []
    useRegExpEngine((source) => {
      sources.push(source)
      return {test: () => false}
    })

    const started = performance.now()
    expectEval('s.matches("\\\\d*\\\\d*\\\\d*\\\\d*x")', false, {s: '1'.repeat(800)})
    assert.ok(performance.now() - started < 1000)
    assert.deepStrictEqual(sources, ['\\d*\\d*\\d*\\d*x'])
  })

  test('should report an invalid regular expression when the engine throws', () => {
    useRegExpEngine(() => {
      throw new Error('look-around is not supported')
    })

    expectEvalThrows('"hello".matches("(?=h)h")', /Invalid regular expression: \(\?=h\)h/)
  })

  test('should go back to RegExp when given null', () => {
    useRegExpEngine(() => {
      throw new Error('look-around is not supported')
    })
    useRegExpEngine(null)

    expectEval('"hello".matches("(?=h)h")', true)
    expectEvalThrows('"hello".matches("[")', /Invalid regular expression: \[/)
  })
})
