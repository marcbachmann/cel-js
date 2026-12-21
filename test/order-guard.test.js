import {describe, test, afterEach} from 'node:test'
import {useOrderGuard} from '../lib/index.js'
import {assert, expectEval} from './helpers.js'

const isEmpty = (v) => v === ''
const ordered = (left, right) => !(isEmpty(left) || isEmpty(right))

describe('useOrderGuard', () => {
  afterEach(() => useOrderGuard(null))

  test('should compare as usual without a guard', () => {
    expectEval('"" < "a"', true)
    expectEval('"" <= "a"', true)
    expectEval('"a" > ""', true)
    expectEval('"a" >= ""', true)
    expectEval('1 < 2', true)
    expectEval('2.5 >= 2', true)
  })

  test('should make <, <=, > and >= false when the guard returns false', () => {
    useOrderGuard(ordered)

    expectEval('"" < "a"', false)
    expectEval('"" <= "a"', false)
    expectEval('"" > "a"', false)
    expectEval('"" >= "a"', false)
    expectEval('"a" < ""', false)
    expectEval('"a" <= ""', false)
    expectEval('"a" > ""', false)
    expectEval('"a" >= ""', false)
    expectEval('"" <= ""', false)
  })

  test('should compare as usual when the guard returns true', () => {
    useOrderGuard(ordered)

    expectEval('"a" < "b"', true)
    expectEval('"a" <= "a"', true)
    expectEval('"b" > "a"', true)
    expectEval('"b" >= "c"', false)
    expectEval('1 < 2', true)
    expectEval('1u >= 2u', false)
    expectEval('x <= 2.5', true, {x: 1n})
  })

  test('should not change equality', () => {
    useOrderGuard(() => false)

    expectEval('"" == ""', true)
    expectEval('1 != 2', true)
  })

  test('should apply to every ordered type', () => {
    useOrderGuard(() => false)

    expectEval('1 < 2', false)
    expectEval('1u < 2u', false)
    expectEval('1.5 < 2.5', false)
    expectEval('1 < 2.5', false)
    expectEval('false < true', false)
    expectEval('timestamp("2020-01-01T00:00:00Z") < timestamp("2021-01-01T00:00:00Z")', false)
    expectEval('duration("1s") < duration("2s")', false)
  })

  test('should pass the operands and the comparison node to the guard', () => {
    const calls = []
    useOrderGuard((left, right, ast) => {
      calls.push([left, right, ast.op])
      return true
    })

    expectEval('x < 2.5', true, {x: 1n})
    expectEval('"b" >= "a"', true)
    assert.deepStrictEqual(calls, [
      [1n, 2.5, '<'],
      ['b', 'a', '>=']
    ])
  })

  test('should go back to always ordered when given null', () => {
    useOrderGuard(() => false)
    useOrderGuard(null)

    expectEval('1 < 2', true)
  })
})
