import { Eye, EyeOff } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { TextField } from './TextField'

type Props = Omit<ComponentProps<typeof TextField>, 'type' | 'trailing'>

/** Campo de senha com o botão de mostrar/ocultar. */
export function PasswordField(props: Props) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      // Visível vira type="text": sem isto, o teclado do celular corrigiria a senha.
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          // Sem tirar o foco do campo: o teclado do celular continua aberto.
          onMouseDown={(event) => event.preventDefault()}
          aria-label={`${visible ? 'Ocultar' : 'Mostrar'} senha (${props.label})`}
          className="flex size-full items-center justify-center rounded-md"
        >
          <Icon className="size-5" aria-hidden />
        </button>
      }
    />
  )
}
