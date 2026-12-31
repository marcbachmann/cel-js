import {test, describe} from 'node:test'
import {TestEnvironment} from './helpers.js'

const {expectEval, expectEvalThrows} = new TestEnvironment()

describe('timestamp and duration ranges', () => {
  const max = 'timestamp("9999-12-31T23:59:59Z")'
  const min = 'timestamp("0001-01-01T00:00:00Z")'

  test('rejects timestamps outside 0001-9999', () => {
    for (const expr of [
      `${max} + duration("1s")`,
      `duration("1s") + ${max}`,
      `${max} - duration("-1s")`,
      `${min} + duration("-1s")`,
      `${min} - duration("1ns")`,
      `${min} + duration("-1ns")`
    ]) {
      expectEvalThrows(expr, /Timestamp out of range/)
    }
  })

  test('rejects durations beyond 315576000000 seconds', () => {
    for (const expr of [
      'duration("315576000001s")',
      'duration("-315576000001s")',
      'duration("315576000000s1ns")',
      'duration("200000000000s") + duration("200000000000s")',
      'duration("-200000000000s") - duration("200000000000s")'
    ]) {
      expectEvalThrows(expr, /Duration out of range/)
    }
  })

  test('accepts the boundaries', () => {
    expectEval(`${max} + duration("0s") == ${max}`, true)
    expectEval(`${min} - duration("0s") == ${min}`, true)
    expectEval('duration("315576000000s").getSeconds()', 315576000000n)
    expectEval('duration("-315576000000s").getSeconds()', -315576000000n)
  })
})
