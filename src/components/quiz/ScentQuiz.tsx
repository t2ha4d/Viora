import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useProducts } from '@/hooks/useCatalog'
import { QuizSteps } from './QuizSteps'

/**
 * The "Find my scent" window. A native modal <dialog> keeps focus inside, closes with Escape and
 * returns focus to the button that opened it.
 */
export function ScentQuiz({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { data: products = [] } = useProducts()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // Start on the choices rather than on the close button.
      dialog.querySelector<HTMLElement>('input:checked, input, h3')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby="quiz-title"
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="on-dark m-auto max-h-[min(44rem,calc(100dvh-1.5rem))] w-[min(36rem,calc(100vw-1.5rem))] translate-y-4 overflow-x-hidden rounded-3xl border border-gold-500/40 bg-night-900 bg-[radial-gradient(30rem_20rem_at_20%_0%,rgb(215_184_112/0.2),transparent_70%)] p-0 text-ivory opacity-0 shadow-2xl transition-[opacity,translate,overlay,display] transition-discrete duration-(--motion-base) backdrop:bg-night-900/70 open:translate-y-0 open:opacity-100 starting:open:translate-y-4 starting:open:opacity-0"
    >
      <div className="p-5 sm:p-7">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="quiz-title" className="text-xl text-gold-500">
            Find my scent
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-11 place-items-center rounded-full text-gold-300 hover:bg-white/10"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <QuizSteps products={products} />
      </div>
    </dialog>
  )
}
