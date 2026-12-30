/**
 * Cordis plugin entry for dsh-provider-params.
 *
 * Registers four read-only tools on the `tools` service. No storage, no
 * network, no session writes.
 *
 * @module dsh-provider-params/plugin
 */
import type { Context } from '@deepseek-ai/cordis'
import { createTools } from './tools.js'

/** Stable plugin name used by the profile patch. */
export const name = 'dsh-provider-params'

/** The only hard service: the tool registry. */
export const inject = ['tools']

/** Register every tool once. */
export async function apply(ctx: Context): Promise<void> {
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted) return
  const registerTools = () => {
    const disposers = createTools().map((tool) => ctx.tools.register(tool))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        if (typeof disposers[i] === 'function') disposers[i]()
      }
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerTools, 'dsh-provider-params: tools')
  else registerTools()
}
