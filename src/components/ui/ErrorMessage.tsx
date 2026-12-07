import { Button } from './Button'

export function ErrorMessage({ onRetry, message }: { onRetry?: () => void; message?: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-700/30 bg-white px-6 py-12 text-center"
    >
      <h2 className="text-3xl">Something went wrong</h2>
      <p className="mx-auto mt-2 max-w-sm text-neutral-700">
        {message ?? 'We could not load this content. Please check your connection and try again.'}
      </p>
      {onRetry && (
        <Button onClick={onRetry} className="mt-6">
          Try again
        </Button>
      )}
    </div>
  )
}
