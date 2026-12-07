import type { Gender, ScentFamily } from '@/types'
import { respond } from './mock'

export interface ScentPreferences {
  name: string
  email: string
  audience: Gender
  family: ScentFamily
}

/** Throws ApiError for failures the visitor should see. */
export interface PreferencesService {
  submit(preferences: ScentPreferences): Promise<void>
}

// Demo implementation: there is no backend, so nothing is sent or stored anywhere.
const localPreferencesService: PreferencesService = {
  submit: () => respond(undefined, 600),
}

export const preferencesService: PreferencesService = localPreferencesService
