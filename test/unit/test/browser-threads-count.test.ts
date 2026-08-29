import { describe, expect, it } from 'vitest'
import { getThreadsCount } from '../../../packages/vitest/src/node/pools/browser.js'

function project(options: {
  headless?: boolean
  supportsParallelism?: boolean
  projectMaxWorkers?: number
  rootMaxWorkers?: number
}) {
  return {
    config: {
      browser: { headless: options.headless ?? true },
      maxWorkers: options.projectMaxWorkers,
    },
    browser: {
      provider: { supportsParallelism: options.supportsParallelism ?? true },
    },
    vitest: {
      config: { maxWorkers: options.rootMaxWorkers },
    },
  } as any
}

describe('getThreadsCount', () => {
  it('falls back to the default when nothing sets maxWorkers', () => {
    expect(getThreadsCount(project({}), 8)).toBe(8)
  })

  it('uses the maxWorkers set on the project', () => {
    expect(getThreadsCount(project({ projectMaxWorkers: 3 }), 8)).toBe(3)
  })

  // `--maxWorkers` on the CLI lands in the root config, not in any project's,
  // so reading only the project's value made the flag do nothing in browser
  // mode while `maxWorkers` in the project config worked.
  it('uses the root maxWorkers when the project does not set one', () => {
    expect(getThreadsCount(project({ rootMaxWorkers: 1 }), 8)).toBe(1)
  })

  it('prefers the maxWorkers set on the project over the root one', () => {
    expect(getThreadsCount(project({ projectMaxWorkers: 3, rootMaxWorkers: 1 }), 8)).toBe(3)
  })

  it('stays serial when the browser is headed', () => {
    expect(getThreadsCount(project({ headless: false, rootMaxWorkers: 4 }), 8)).toBe(1)
  })

  it('stays serial when the provider cannot parallelize', () => {
    expect(getThreadsCount(project({ supportsParallelism: false, rootMaxWorkers: 4 }), 8)).toBe(1)
  })
})
