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
import { ApiError, authService } from '@/services'
import { API_BASE_URL } from '@/services/config'
import { useAuthStore } from '@/store/authStore'

export default function LoginPage() {
  usePageMeta({ title: 'Log in', noindex: true })
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signIn } = useAuthStore()
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', remember: false },
  })

  if (user) return <Navigate to={redirectTo} replace />

  const onSubmit = async (values: LoginValues) => {
    try {
      signIn(await authService.login(values))
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setError('root', {
        message:
          error instanceof ApiError ? error.message : 'Something went wrong. Please try again.',
      })
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your Viora account."
      footer={
        <>
          New to Viora?{' '}
          <Link
            to="/signup"
            state={location.state}
            className="font-semibold text-gold-300 underline underline-offset-4"
          >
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
        {errors.root && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {errors.root.message}
          </p>
        )}
        <Checkbox label="Keep me logged in on this device" {...register('remember')} />
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </Button>
        {!API_BASE_URL && (
          <p className="text-center text-xs text-gold-100">
            Demo only: any valid email and password will work. Nothing is sent anywhere.
          </p>
        )}
      </form>
    </AuthLayout>
  )
}
