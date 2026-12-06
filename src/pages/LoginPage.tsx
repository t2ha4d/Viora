import { zodResolver } from '@hookform/resolvers/zod'
import { Mail } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { usePageMeta } from '@/hooks/usePageMeta'
import { loginSchema, type LoginValues } from '@/lib/validation'
import { useAuthStore } from '@/store/authStore'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function LoginPage() {
  usePageMeta({ title: 'Log in', noindex: true })
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signIn } = useAuthStore()
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', remember: false },
  })

  if (user) return <Navigate to={redirectTo} replace />

  const onSubmit = async (values: LoginValues) => {
    await wait(600) // stands in for a network request
    // Demo only: there is no account database, so the display name comes from the email.
    signIn({ name: values.email.split('@')[0], email: values.email })
    navigate(redirectTo, { replace: true })
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your Viora account."
      footer={
        <>
          New to Viora?{' '}
          <Link to="/signup" className="font-semibold text-gold-800 underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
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
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Checkbox label="Keep me logged in on this device" {...register('remember')} />
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </Button>
        <p className="text-center text-xs text-neutral-600">
          Demo only: any valid email and password will work. Nothing is sent anywhere.
        </p>
      </form>
    </AuthLayout>
  )
}
