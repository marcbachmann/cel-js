import {test, describe} from 'node:test'
import {TestEnvironment} from './helpers.js'

const {expectEval} = new TestEnvironment({homogeneousAggregateLiterals: false})

describe('uint equality inside lists, maps and in', () => {
  test('matches int and double values', () => {
    for (const expr of [
      'dyn(3u) in [5, 4, 3]',
      'dyn(3) in [5u, 4u, 3u]',
      'dyn(3.0) in [5u, 3u]',
      '[dyn(1u)] == [dyn(1)]',
      '[1.0, 2.0, 3] == [1u, 2, 3u]',
      '{"a": dyn(1u)} == {"a": dyn(1)}',
      'dyn(3u) in [3u]'
    ]) {
      expectEval(expr, true)
    }
  })

  test('still tells different values apart', () => {
    expectEval('dyn(3u) in [4, 5.0]', false)
    expectEval('[dyn(1u)] == [dyn(2)]', false)
    expectEval('[dyn(1u)] == [dyn("1")]', false)
  })
})
