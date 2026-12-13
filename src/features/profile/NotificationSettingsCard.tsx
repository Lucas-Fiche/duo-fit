import { Card, CardTitle, ErrorMessage, Skeleton, Toggle } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useMyProfile, useUpdateProfile } from '@/hooks/useProfile'
import { getErrorMessage } from '@/lib/errors'
import type { ProfilePatch } from '@/services/profiles.service'
import { SettingRow } from './SettingRow'

/**
 * Preferências de notificação. "Permitir cutucadas" já vale agora (o
 * banco recusa cutucadas se estiver desligado). As outras duas ficam
 * salvas para quando as notificações push chegarem.
 */
export function NotificationSettingsCard() {
  const { challenge } = useChallenge()
  const { data: profile } = useMyProfile()
  const updateProfile = useUpdateProfile()

  const change = (patch: ProfilePatch) => updateProfile.mutate(patch)

  return (
    <Card aria-label="Notificações" className="flex flex-col gap-3">
      <CardTitle>Notificações</CardTitle>

      {!profile ? (
        <Skeleton className="h-32" />
      ) : (
        <div className="flex flex-col divide-y divide-outline-variant">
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
              description="Lembrar de registrar o peso da semana"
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
      <p className="text-body-sm text-on-surface-variant">
        Por enquanto os avisos aparecem dentro do app. As notificações no celular (push) chegam numa próxima versão e já
        vão respeitar estas escolhas.
      </p>
    </Card>
  )
}
