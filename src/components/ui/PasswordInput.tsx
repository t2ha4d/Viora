import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from './Input'

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'icon' | 'endAdornment'>

export function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      // Larger dots while hidden; typed text and the placeholder keep the normal size.
      inputClassName="[&[type=password]:not(:placeholder-shown)]:font-[Verdana,sans-serif] [&[type=password]:not(:placeholder-shown)]:text-2xl [&[type=password]:not(:placeholder-shown)]:tracking-[0.12em]"
      placeholder={props.placeholder ?? ' '}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="grid size-10 place-items-center rounded-full text-gold-800 hover:bg-gold-100"
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      }
    />
  )
}
