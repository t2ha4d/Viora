import { z } from 'zod'

const email = z
  .string()
  .trim()
  .min(1, 'Enter your email address.')
  .pipe(z.email('Enter a valid email address, like name@example.com.'))

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
  remember: z.boolean(),
})

export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Your name must be at least 2 characters.')
      .max(60, 'Your name must be 60 characters or fewer.'),
    email,
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .regex(/[A-Za-z]/, 'Include at least one letter.')
      .regex(/\d/, 'Include at least one number.'),
    confirmPassword: z.string().min(1, 'Confirm your password.'),
    demoAck: z.boolean().refine((v) => v, 'Please confirm to continue.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

export const preferencesSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Your name must be at least 2 characters.')
    .max(60, 'Your name must be 60 characters or fewer.'),
  email,
  audience: z.enum(['women', 'men', 'unisex'], 'Choose who the scent is for.'),
  family: z.enum(['Floral', 'Oriental', 'Woody', 'Aromatic', 'Fruity'], 'Choose a scent family.'),
})

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Enter your password.'),
})

export type DeleteAccountValues = z.infer<typeof deleteAccountSchema>
export type PreferencesValues = z.infer<typeof preferencesSchema>
export type LoginValues = z.infer<typeof loginSchema>
export type SignupValues = z.infer<typeof signupSchema>
