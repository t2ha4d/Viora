import { useQuery } from '@tanstack/react-query'
import { formatPrice } from '@/lib/format'
import { shopService } from '@/services/shopService'

const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

export function OrderHistory({ email }: { email: string }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ['orders', email],
    queryFn: () => shopService.orders(),
    staleTime: 0,
  })

  return (
    <section aria-labelledby="orders-title" className="mb-8 border-b border-white/20 pb-8">
      <h2 id="orders-title" className="text-2xl text-white">
        Your orders
      </h2>
      {isPending ? (
        <p role="status" className="mt-3 text-sm text-gold-100">
          Loading your orders…
        </p>
      ) : isError ? (
        <p role="alert" className="mt-3 text-sm text-gold-100">
          We could not load your orders. Reload the page to try again.
        </p>
      ) : data.length === 0 ? (
        <p className="mt-3 text-sm text-gold-100">No orders yet.</p>
      ) : (
        <ul className="mt-4 max-h-80 space-y-3 overflow-y-auto">
          {data.map((order) => (
            <li key={order.id} className="rounded-xl border border-white/20 p-3 text-sm">
              <p className="flex justify-between gap-3 font-semibold text-white">
                <span>
                  Order #{order.id} · {date.format(new Date(order.createdAt))}
                </span>
                <span>{formatPrice(order.total)}</span>
              </p>
              <ul className="mt-1 text-gold-100">
                {order.items.map((item) => (
                  <li key={`${item.name}-${item.ml}`}>
                    {item.quantity} × {item.name}, {item.ml} ml
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
