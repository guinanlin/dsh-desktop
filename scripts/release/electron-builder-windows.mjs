import { createRequire } from 'node:module'
import { installWindowsDirectoryInstaller } from './windows-directory-installer.mjs'

installWindowsDirectoryInstaller()
if (process.env.DSH_DESKTOP_LOCAL_PACKAGE === '1') {
  // Local Windows packages are distributed from the operator COS directory.
  // The updater reads latest/latest.yml under this root, so the feed is that
  // directory rather than the official policy service.
  const updatesBaseUrl = 'https://dty2022-1251005267.cos.ap-nanjing.myqcloud.com/software/dshdesktop/'
  const feedUrl = `${updatesBaseUrl}latest/`
  process.argv.push(
    `--config.extraMetadata.dshDesktopUpdates.updatesBaseUrl=${updatesBaseUrl}`,
    '--config.extraMetadata.dshDesktopUpdates.strategy=feed',
    '--config.publish.provider=generic',
    `--config.publish.url=${feedUrl}`,
    // These packages are unsigned. Keep signature checks on official releases.
    '--config.win.verifyUpdateCodeSignature=false'
  )
}
if (process.env.JSIGN_JAR || process.env.JSIGN_PIN_FILE) {
  if (!process.env.JSIGN_JAR || !process.env.JSIGN_PIN_FILE) {
    throw new Error('Incomplete Jsign environment for Windows installer packaging')
  }
  process.argv.push('--config.win.signtoolOptions.sign=./scripts/release/jsign-windows-hook.mjs')
}
const require = createRequire(import.meta.url)
require('electron-builder/cli.js')
