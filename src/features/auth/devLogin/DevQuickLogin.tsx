import { Loader2 } from 'lucide-react'
import { ErrorMessage, PasswordField } from '@/components/ui'
import { cn } from '@/lib/cn'
import { DEV_TEST_ACCOUNTS, type DevTestAccount } from './devTestAccounts'
import { useDevQuickLogin } from './useDevQuickLogin'

/** Bloco da tela de login para entrar com um toque nas contas de teste. Só no ambiente de dev. */
export default function DevQuickLogin() {
  const login = useDevQuickLogin()

  return (
    <section
      aria-label="Acesso rápido às contas de teste"
      className="flex flex-col gap-3 rounded-lg border-2 border-dashed border-gold bg-gold-soft p-3.5"
    >
      <div className="flex flex-col gap-1.5">
        <span className="self-start rounded-md bg-gold px-2 py-0.5 font-display text-label-sm font-extrabold tracking-wide text-on-surface uppercase">
          DEV · Acesso rápido
        </span>
        <p className="text-body-sm text-on-surface-variant">Toque em um perfil para entrar automaticamente.</p>
      </div>

      {login.isAskingPassword && (
        <PasswordField
          id="dev-login-password"
          label="Senha das contas de teste"
          placeholder="Digite a senha"
          autoComplete="off"
          value={login.password}
          onChange={(event) => login.changePassword(event.target.value)}
          hint="Pedida uma vez: fica guardada só neste aparelho."
          error={login.passwordError}
        />
      )}

      <div className="grid grid-cols-2 gap-2">
        {DEV_TEST_ACCOUNTS.map((account) => (
          <AccountButton
            key={account.email}
            account={account}
            isLoading={login.pendingEmail === account.email}
            disabled={login.pendingEmail !== null}
            onClick={() => void login.signIn(account)}
          />
        ))}
      </div>

      <ErrorMessage message={login.loginError} />

      {!login.isAskingPassword && (
        <button
          type="button"
          onClick={login.askPassword}
          disabled={login.pendingEmail !== null}
          className="self-start font-display text-label-sm font-extrabold text-on-surface-variant underline"
        >
          Trocar a senha guardada
        </button>
      )}
    </section>
  )
}

type AccountButtonProps = { account: DevTestAccount; isLoading: boolean; disabled: boolean; onClick: () => void }

/** Perfil de teste: inicial colorida (as fotos são privadas antes do login) e nome. */
function AccountButton({ account, isLoading, disabled, onClick }: AccountButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={isLoading}
      className={cn(
        'flex min-h-12 min-w-0 items-center gap-2 rounded-md border-2 border-b-4 border-stroke bg-surface-container-lowest px-2.5 py-1.5',
        'transition active:translate-y-0.5 active:border-b-2',
        disabled && !isLoading && 'opacity-50',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full font-display text-label-lg font-extrabold',
          account.avatarClass,
        )}
      >
        {isLoading ? <Loader2 className="size-4 animate-spin" /> : account.name[0]}
      </span>
      <span className="truncate font-display text-label-lg font-extrabold text-on-surface">{account.name}</span>
    </button>
  )
}
