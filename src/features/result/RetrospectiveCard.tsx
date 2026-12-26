import { TeamsComparison } from '@/components/duel/TeamsComparison'
import { PageSection } from '@/components/layout/PageSection'
import { Card, ComparisonTable } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { formatDays } from '@/lib/standings'
import type { ChallengeResult } from '@/services/result.service'

/** Números do desafio inteiro: comparação lado a lado + números do meu casal. */
export function RetrospectiveCard({ result, userId }: { result: ChallengeResult; userId: string }) {
  const isTeams = result.mode === 'teams'

  return (
    <PageSection title="Retrospectiva">
      <Card>
        {isTeams ? (
          <TeamsComparison teams={result.teams} scores={result.teamScores} workoutDays={result.workoutDays} />
        ) : (
          <PlayersComparison result={result} userId={userId} />
        )}
      </Card>

      {isTeams && <h3 className="px-1 font-display text-title-md tracking-tight text-on-surface">Seu casal</h3>}
      <div className="grid grid-cols-3 gap-2.5">
        <CoupleStat label="Treinos juntos" value={formatNumber(result.stats.togetherWorkouts)} />
        <CoupleStat label="Check-ins" value={formatNumber(result.stats.totalCheckIns)} />
        <CoupleStat label="Favorita" value={result.stats.favoriteActivity ?? '—'} isText />
      </div>
    </PageSection>
  )
}

function PlayersComparison({ result, userId }: { result: ChallengeResult; userId: string }) {
  const scoreOf = (id: string) => result.scores.find((score) => score.userId === id)
  const cards = result.immunity_cards_per_person

  const rows = [
    { label: 'Dias treinados', valueOf: (id: string) => formatDays(result.workoutDays[id] ?? 0) },
    { label: 'Melhor streak', valueOf: (id: string) => formatDays(scoreOf(id)?.bestStreak ?? 0) },
  ]
  if (cards > 0) {
    rows.push({ label: 'Days Off usados', valueOf: (id) => `${cards - (scoreOf(id)?.cardsLeft ?? cards)}/${cards}` })
  }

  return (
    <ComparisonTable
      columns={result.members.map((member) => ({
        id: member.user_id,
        name: member.user_id === userId ? 'Você' : firstName(member.profile.display_name),
        color: member.color,
      }))}
      rows={rows}
    />
  )
}

/** Número do casal. `isText` = nome de atividade: fonte menor e quebra em até 2 linhas. */
function CoupleStat({ label, value, isText }: { label: string; value: string; isText?: boolean }) {
  return (
    <Card className="flex min-w-0 flex-col items-center justify-center gap-0.5 px-1 py-3 text-center">
      <span
        className={cn(
          'w-full font-display font-extrabold text-on-surface',
          isText
            ? 'line-clamp-2 text-[15px] leading-tight break-words hyphens-auto'
            : 'tabular truncate text-[26px] leading-[30px]',
        )}
      >
        {value}
      </span>
      <span className="text-body-sm text-on-surface-variant">{label}</span>
    </Card>
  )
}
