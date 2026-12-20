import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const projectRoot = path.resolve(import.meta.dirname, '..')

describe('DSH Desktop sidebar branding', () => {

  it('uses upstream platform-aware collapsed titlebar spacing', async () => {
    const client = await readFile(
      path.join(projectRoot, 'node_modules/@deepseek-ai/dsh-client-ui-layout/lib/client.js'),
      'utf8'
    )

    // rc.4 ships this layout client minified; the platform checks are unchanged.
    expect(client).toContain('document.documentElement.dataset.platform===`darwin`')
    expect(client).toContain('document.documentElement.hasAttribute(`data-windows-titlebar`)')
    expect(client).toContain('const collapsedWidth=!sidebarOccupied||drawer||darwin||windowsTitlebar?0:56')
    expect(client).toContain('sidebar===0?collapsedWidth')
  })

  it('keeps the sidebar brand identity marked so Desktop can hide it', async () => {
    const client = await readFile(
      path.join(projectRoot, 'node_modules/@deepseek-ai/dsh-client-ui-sidebar/lib/client.js'),
      'utf8'
    )
    const source = await readFile(
      path.join(projectRoot, 'node_modules/@deepseek-ai/dsh-client-ui-sidebar/src/client/SidebarRoot.tsx'),
      'utf8'
    )
    const desktopUi = await readFile(
      path.join(projectRoot, 'packages/dsh-desktop-client-ui/client.js'),
      'utf8'
    )

    // 0.3 dropped the marker that Desktop CSS uses to hide the sidebar wordmark.
    expect(client).toContain('"data-dsh-sidebar-brand-identity":true')
    expect(source).toContain('data-dsh-sidebar-brand-identity=""')
    expect(desktopUi).toContain('[data-dsh-sidebar-brand-identity] { display:none !important; }')
    // Hiding the mark alone leaves the logo row's reserved height as a blank band.
    expect(desktopUi).toContain(':has(> :is(button, span) > [data-dsh-sidebar-brand-identity])')
    expect(desktopUi).toContain('height:0 !important; min-height:0 !important;')
  })

  it('installs the source logo into the Harness static frontend', async () => {
    const packageJson = JSON.parse(
      await readFile(path.join(projectRoot, 'package.json'), 'utf8')
    ) as { scripts: { postinstall: string } }

    expect(packageJson.scripts.postinstall).toContain('node scripts/release/install-brand-assets.mjs')
  })
})
