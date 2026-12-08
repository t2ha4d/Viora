import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useForm } from 'react-hook-form'
import { Link, Navigate } from 'react-router-dom'
import { OrderHistory } from '@/components/account/OrderHistory'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/Button'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { usePageMeta } from '@/hooks/usePageMeta'
import { deleteAccountSchema, type DeleteAccountValues } from '@/lib/validation'
import { ApiError, authService } from '@/services'
import { shopService } from '@/services/shopService'
import { useAuthStore } from '@/store/authStore'

export default function AccountPage() {
  usePageMeta({ title: 'Your account', noindex: true })
  const { user, signOut } = useAuthStore()
  const [deleted, setDeleted] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: '' },
  })

  if (deleted) return <Navigate to="/" replace />
  if (!user) return <Navigate to="/login" replace state={{ from: '/account' }} />

  const onSubmit = async ({ password }: DeleteAccountValues) => {
    try {
      await authService.deleteAccount(password)
      // Rendered before signing out, so the visitor goes home and not to the login page.
      flushSync(() => setDeleted(true))
      signOut()
    } catch (error) {
      setError('root', {
        message:
          error instanceof ApiError ? error.message : 'Something went wrong. Please try again.',
      })
    }
  }

  return (
    <AuthLayout
      title="Your account"
      subtitle={`${user.name} · ${user.email}`}
      footer={
        <Link to="/collection" className="font-semibold text-gold-300 underline underline-offset-4">
          Back to the collection
        </Link>
      }
    >
      {shopService.online && <OrderHistory email={user.email} />}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <h2 className="text-2xl text-white">Delete my account</h2>
        <p className="text-sm text-gold-100">
          This removes your account, saved cart and orders for good. Enter your password to confirm.
        </p>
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
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Deleting…' : 'Delete my account'}
        </Button>
      </form>
    </AuthLayout>
  )
}
