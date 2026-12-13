import { LogOut } from 'lucide-react'
import { ComingSoon } from '@/components/layout/ComingSoon'
import { Button } from '@/components/ui'
import { signOut } from '@/services/auth.service'

// Próxima etapa: dados da dupla, instalar PWA, notificações e conta.
export function ProfilePage() {
  return (
    <>
      <ComingSoon title="Perfil & Ajustes" />
      <div className="flex justify-center p-4">
        <Button variant="ghost" leftIcon={<LogOut className="size-4" />} onClick={() => void signOut()}>
          Sair da conta
        </Button>
      </div>
    </>
  )
}
