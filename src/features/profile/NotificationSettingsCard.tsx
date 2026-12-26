import { PageSection } from '@/components/layout/PageSection'
import { Card, ErrorMessage, Skeleton, Toggle } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useMyProfile, useUpdateProfile } from '@/hooks/useProfile'
import { getErrorMessage } from '@/lib/errors'
import type { ProfilePatch } from '@/services/profiles.service'
import { PushDeviceSetting } from './PushDeviceSetting'
import { SettingRow } from './SettingRow'

/**
 * Notificações: o bloco do topo liga o push neste aparelho; os
 * interruptores escolhem quais avisos a conta recebe (em todos os
 * aparelhos). "Permitir cutucadas" também bloqueia a cutucada no banco.
 */
export function NotificationSettingsCard() {
  const { challenge } = useChallenge()
  const { data: profile } = useMyProfile()
  const updateProfile = useUpdateProfile()

  const change = (patch: ProfilePatch) => updateProfile.mutate(patch)

  return (
    <PageSection title="Notificações">
      <Card className="flex flex-col gap-4">
        <PushDeviceSetting />

        {!profile ? (
          <Skeleton className="h-32" />
        ) : (
          <div className="flex flex-col divide-y-2 divide-stroke">
            <SettingRow
              title="Novo check-in do parceiro"
              description="Avisar quando seu parceiro publicar um treino"
              control={
                <Toggle
                  label="Novo check-in do parceiro"
                  checked={profile.notify_partner_checkin}
                  onChange={(value) => change({ notify_partner_checkin: value })}
                />
              }
            />
            <SettingRow
              title="Reações nos meus treinos"
              description="Avisar quando alguém do desafio reagir a um check-in seu"
              control={
                <Toggle
                  label="Reações nos meus treinos"
                  checked={profile.notify_reactions}
                  onChange={(value) => change({ notify_reactions: value })}
                />
              }
            />
            <SettingRow
              title="Permitir cutucadas do parceiro"
              description="Desligado, seu parceiro não consegue te cutucar"
              control={
                <Toggle
                  label="Permitir cutucadas do parceiro"
                  checked={profile.allow_nudges}
                  onChange={(value) => change({ allow_nudges: value })}
                />
              }
            />
            {challenge.weekly_weight_enabled && (
              <SettingRow
                title="Lembrete semanal de pesagem"
                description="Lembrar de registrar o peso para acompanhar sua evolução"
                control={
                  <Toggle
                    label="Lembrete semanal de pesagem"
                    checked={profile.weekly_weight_reminder}
                    onChange={(value) => change({ weekly_weight_reminder: value })}
                  />
                }
              />
            )}
          </div>
        )}

        <ErrorMessage message={updateProfile.error ? getErrorMessage(updateProfile.error) : null} />
      </Card>
      <p className="px-1 text-body-sm text-on-surface-variant">
        Estas escolhas valem para todos os seus aparelhos. Com o app aberto, tudo também atualiza ao vivo na tela.
      </p>
    </PageSection>
  )
}
