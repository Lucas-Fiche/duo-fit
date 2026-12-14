import { PageSection } from '@/components/layout/PageSection'
import { Card } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { formatDays } from '@/lib/challengeResult'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { ChallengeResult } from '@/services/result.service'

type Row = { label: string; valueOf: (userId: string) => string }

/** Números do desafio inteiro: comparação lado a lado + números do casal. */
export function RetrospectiveCard({ result, userId }: { result: ChallengeResult; userId: string }) {
  const scoreOf = (id: string) => result.scores.find((score) => score.userId === id)
  const cards = result.immunity_cards_per_person

  const rows: Row[] = [
    { label: 'Dias treinados', valueOf: (id) => formatDays(result.workoutDays[id] ?? 0) },
    { label: 'Melhor streak', valueOf: (id) => formatDays(scoreOf(id)?.bestStreak ?? 0) },
  ]
  if (cards > 0) {
    rows.push({ label: 'Days Off usados', valueOf: (id) => `${cards - (scoreOf(id)?.cardsLeft ?? cards)}/${cards}` })
  }

  return (
    <PageSection title="Retrospectiva">
      <Card>
        <table className="w-full text-left">
          <thead>
            <tr className="font-display text-label-lg">
              <th scope="col" className="sr-only">
                Estatística
              </th>
              {result.members.map((member) => (
                <th
                  key={member.user_id}
                  scope="col"
                  className={cn('pb-2 text-right font-extrabold', PARTNER_STYLES[member.color].text)}
                >
                  {member.user_id === userId ? 'Você' : firstName(member.profile.display_name)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t-2 border-stroke">
                <th scope="row" className="py-2.5 text-body-md font-normal text-on-surface-variant">
                  {row.label}
                </th>
                {result.members.map((member) => (
                  <td
                    key={member.user_id}
                    className="tabular py-2.5 text-right font-display text-title-md font-extrabold text-on-surface"
                  >
                    {row.valueOf(member.user_id)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="grid grid-cols-3 gap-2.5">
        <CoupleStat label="Treinos juntos" value={formatNumber(result.stats.togetherWorkouts)} />
        <CoupleStat label="Check-ins" value={formatNumber(result.stats.totalCheckIns)} />
        <CoupleStat label="Favorita" value={result.stats.favoriteActivity ?? '—'} isText />
      </div>
    </PageSection>
  )
}

/** Número do casal. `isText` = nome de atividade: fonte menor e quebra em até 2 linhas. */
function CoupleStat({ label, value, isText }: { label: string; value: string; isText?: boolean }) {
  return (
    <Card className="flex min-w-0 flex-col items-center justify-center gap-0.5 px-2 py-3 text-center">
      <span
        className={cn(
          'w-full font-display font-extrabold text-on-surface',
          isText
            ? 'line-clamp-2 text-title-md leading-tight break-words'
            : 'tabular truncate text-[26px] leading-[30px]',
        )}
      >
        {value}
      </span>
      <span className="text-body-sm text-on-surface-variant">{label}</span>
    </Card>
  )
}
