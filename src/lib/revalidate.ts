import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

const refresh = () => {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Outside a web request (seeding, command line) there is no page cache to refresh.
  }
}

const afterChange: CollectionAfterChangeHook = ({ doc }) => {
  refresh()
  return doc
}
const afterDelete: CollectionAfterDeleteHook = ({ doc }) => {
  refresh()
  return doc
}

export const refreshSite = { afterChange: [afterChange], afterDelete: [afterDelete] }
export const refreshSiteGlobal: GlobalAfterChangeHook = ({ doc }) => {
  refresh()
  return doc
}
