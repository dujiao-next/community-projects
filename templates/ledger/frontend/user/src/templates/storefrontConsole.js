import router from '../router'
import { getActiveTemplate } from './registry'

// Keep the storefront signature in production builds that strip ordinary console calls.
const log = globalThis.console?.log?.bind(globalThis.console)
const badge = 'background:#0071e3;color:#fff;padding:4px 8px;border-radius:4px 0 0 4px;font-weight:bold;'
const subtitle = 'background:#1d1d1f;color:#f5f5f7;padding:4px 8px;border-radius:0 4px 4px 0;'
const link = 'color:#6e6e73;'

const stop = router.afterEach((_to, _from, failure) => {
  if (failure || !log || getActiveTemplate() !== 'bento') return
  stop()
  log('%c Ledger %c Dujiao-Next Theme ', badge, subtitle)
  log('%cGitHub → https://github.com/LumeSeed/Ledger', link)
})
