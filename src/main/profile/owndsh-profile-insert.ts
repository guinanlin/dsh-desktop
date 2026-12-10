import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { isMap, isNode, isSeq, parseDocument, type Document, type YAMLSeq } from 'yaml'

/** OwnDsh persists the server origin through settings.update('owndsh'). */
export const OWNDSH_PROFILE_ENTRY_ID = 'owndsh'
export const OWNDSH_PROFILE_PLUGIN_NAME = 'owndsh-plugin'

/**
 * The desktop product overlay is applied after the profile patch and replaces
 * an inserted row. A row created there is not a profile-owned settings entry,
 * so saving the server origin fails. Keep this insert in the profile patch,
 * ahead of any config override for the same id.
 */
export async function seedOwndshProfileInsert(profileDir: string): Promise<void> {
  const path = join(profileDir, 'cordis.patch.yml')
  let text = '[]\n'
  try {
    text = await readFile(path, 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
  const document = parseDocument(text)
  if (document.errors.length > 0) throw document.errors[0]
  if (!isSeq(document.contents)) throw new Error('Profile patch must be a YAML sequence')
  ensureOwndshInsert(document, document.contents)
  const next = String(document)
  const output = next.endsWith('\n') ? next : `${next}\n`
  if (output !== text) await writeFile(path, output)
}

function ensureOwndshInsert(document: Document, sequence: YAMLSeq): void {
  let insert: YAMLSeq | undefined
  for (const item of sequence.items) {
    if (!isMap(item)) continue
    if (item.get('id') === OWNDSH_PROFILE_ENTRY_ID && item.get('insert') === undefined) break
    const nested = item.get('insert', true)
    if (isSeq(nested)) {
      insert = nested
      break
    }
  }
  if (insert === undefined) {
    const created = document.createNode({ insert: [] })
    if (!isMap(created)) throw new Error('Profile insert row is not a map')
    const previous = sequence.items[0]
    if (isNode(previous) && previous.commentBefore) {
      created.commentBefore = previous.commentBefore
      previous.commentBefore = null
    }
    sequence.items.unshift(created)
    const nested = created.get('insert', true)
    if (!isSeq(nested)) throw new Error('Profile insert list is not a sequence')
    insert = nested
  }
  const present = insert.items.some(row => isMap(row) && row.get('id') === OWNDSH_PROFILE_ENTRY_ID)
  if (!present) {
    insert.add(document.createNode({
      id: OWNDSH_PROFILE_ENTRY_ID,
      name: OWNDSH_PROFILE_PLUGIN_NAME
    }))
  }
}
