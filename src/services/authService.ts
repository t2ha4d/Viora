import type { User } from '@/store/authStore'
import { API_BASE_URL } from './config'
import { deleteJson, getJson, postJson } from './http'
import { respond } from './mock'

export interface LoginInput {
  email: string
  password: string
  /** Stay logged in after the browser closes. */
  remember?: boolean
}

export interface SignupInput {
  name: string
  email: string
  password: string
}

/** Throws ApiError for failures the user should see (bad credentials, email taken, ...). */
export interface AuthService {
  login(input: LoginInput): Promise<User>
  signup(input: SignupInput): Promise<User>
  logout(): Promise<void>
  /** Who is logged in. `remembered` is what this browser last knew. */
  currentUser(remembered: User | null): Promise<User | null>
  deleteAccount(password: string): Promise<void>
}

// Demo implementation: there is no account database, so any valid input succeeds. The password is
// accepted and discarded; it is never stored or sent anywhere.
const localAuthService: AuthService = {
  login: ({ email }) => respond({ name: email.split('@')[0], email }, 600),
  signup: ({ name, email }) => respond({ name: name.trim(), email }, 600),
  logout: () => respond(undefined, 0),
  currentUser: (remembered) => respond(remembered, 0),
  deleteAccount: () => respond(undefined, 0),
}

interface UserResponse {
  user: User
}

/** The session lives in a cookie that scripts cannot read; the browser sends it by itself. */
export const apiAuthService: AuthService = {
  async login({ email, password, remember = false }) {
    return (await postJson<UserResponse>('/auth/login', { email, password, remember })).user
  },
  async signup({ name, email, password }) {
    return (await postJson<UserResponse>('/auth/signup', { name, email, password })).user
  },
  logout: () => postJson<void>('/auth/logout'),
  async currentUser() {
    return (await getJson<{ user: User | null }>('/auth/me')).user
  },
  deleteAccount: (password) => deleteJson<void>('/auth/me', { password }),
}

export const authService: AuthService = API_BASE_URL ? apiAuthService : localAuthService
