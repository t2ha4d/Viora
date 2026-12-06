import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, User } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { usePageMeta } from '@/hooks/usePageMeta'
import { signupSchema, type SignupValues } from '@/lib/validation'
import { useAuthStore } from '@/store/authStore'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function SignupPage() {
  usePageMeta({ title: 'Sign up', noindex: true })
  const navigate = useNavigate()
  const { user, signIn } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', demoAck: false },
  })

  if (user) return <Navigate to="/" replace />

  const onSubmit = async (values: SignupValues) => {
    await wait(600) // stands in for a network request
    signIn({ name: values.name.trim(), email: values.email })
    navigate('/', { replace: true })
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Viora to keep your favourite scents close."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-gold-800 underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Your name"
          icon={<User size={18} />}
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="name@example.com"
          icon={<Mail size={18} />}
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Checkbox
          label="I understand this is a demo store and no real account is created."
          error={errors.demoAck?.message}
          {...register('demoAck')}
        />
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  )
}
