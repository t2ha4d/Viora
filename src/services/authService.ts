import type { User } from '@/store/authStore'
import { respond } from './mock'

export interface LoginInput {
  email: string
  password: string
}

export interface SignupInput extends LoginInput {
  name: string
}

/** Throws ApiError for failures the user should see (bad credentials, email taken, ...). */
export interface AuthService {
  login(input: LoginInput): Promise<User>
  signup(input: SignupInput): Promise<User>
  logout(): Promise<void>
}

// Demo implementation: there is no account database, so any valid input succeeds. The password is
// accepted and discarded; it is never stored or sent anywhere.
const localAuthService: AuthService = {
  login: ({ email }) => respond({ name: email.split('@')[0], email }, 600),
  signup: ({ name, email }) => respond({ name: name.trim(), email }, 600),
  logout: () => respond(undefined, 0),
}

export const authService: AuthService = localAuthService
