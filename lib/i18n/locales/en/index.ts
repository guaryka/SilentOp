import { common } from './common'
import { auth } from './auth'
import { dashboard } from './dashboard'
import { calendar } from './calendar'
import { trades } from './trades'
import { csvImport } from './import'
import { apiTest } from './apiTest'

export const en = {
  common,
  auth,
  dashboard,
  calendar,
  trades,
  import: csvImport,
  apiTest
}
export type TranslationType = typeof en
