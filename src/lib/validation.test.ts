import { describe, expect, it } from 'vitest'
import { loginSchema, signupSchema } from './validation'

const messages = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((i) => i.message) ?? []

describe('loginSchema', () => {
  it('accepts valid input and trims the email', () => {
    const r = loginSchema.safeParse({ email: ' a@b.co ', password: 'x', remember: false })
    expect(r.success).toBe(true)
    expect(r.data?.email).toBe('a@b.co')
  })

  it('rejects an empty email, a malformed email and an empty password', () => {
    expect(
      messages(loginSchema.safeParse({ email: '', password: 'x', remember: false })),
    ).toContain('Enter your email address.')
    expect(
      messages(loginSchema.safeParse({ email: 'nope', password: 'x', remember: false })),
    ).toContain('Enter a valid email address, like name@example.com.')
    expect(
      messages(loginSchema.safeParse({ email: 'a@b.co', password: '', remember: false })),
    ).toContain('Enter your password.')
  })
})

describe('signupSchema', () => {
  const valid = {
    name: 'Sara',
    email: 'sara@example.com',
    password: 'secret123',
    confirmPassword: 'secret123',
    demoAck: true,
  }

  it('accepts valid input', () => expect(signupSchema.safeParse(valid).success).toBe(true))

  it.each([
    ['short name', { name: 'A' }, 'Your name must be at least 2 characters.'],
    ['long name', { name: 'x'.repeat(61) }, 'Your name must be 60 characters or fewer.'],
    ['short password', { password: 'a1', confirmPassword: 'a1' }, 'Use at least 8 characters.'],
    [
      'no letter',
      { password: '12345678', confirmPassword: '12345678' },
      'Include at least one letter.',
    ],
    [
      'no digit',
      { password: 'abcdefgh', confirmPassword: 'abcdefgh' },
      'Include at least one number.',
    ],
    ['mismatch', { confirmPassword: 'different1' }, 'Passwords do not match.'],
    ['no acknowledgement', { demoAck: false }, 'Please confirm to continue.'],
  ])('rejects %s', (_label, patch, message) => {
    expect(messages(signupSchema.safeParse({ ...valid, ...patch }))).toContain(message)
  })
})
