import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { useChallenge } from '@/contexts/ChallengeContext'
import { LazyOnboarding } from '@/features/onboarding/LazyOnboarding'
import { useMyProfile } from '@/hooks/useProfile'
import { useUrlFlag } from '@/hooks/useUrlFlag'
import { AccountLinksCard } from './AccountLinksCard'
import { ChangelogSheet } from './ChangelogSheet'
import { EditProfileSheet } from './EditProfileSheet'
import { InstallAppCard } from './install/InstallAppCard'
import { NotificationSettingsCard } from './NotificationSettingsCard'
import { PersonalGoalsSection } from './goals/PersonalGoalsSection'
import { ProfileHeaderCard } from './ProfileHeaderCard'

/** Perfil & Ajustes (print 7). */
export function ProfilePage() {
  const { me } = useChallenge()
  const { data: profile } = useMyProfile()
  // Editar perfil aberto fica na URL (?editar=1).
  const [editing, setEditing] = useUrlFlag('editar')
  const openEditor = () => setEditing(true)
  // Rever o tutorial: modo revisão, não mexe no registro de "visto".
  const [showTutorial, setShowTutorial] = useState(false)
  const [showChangelog, setShowChangelog] = useState(false)

  return (
    <>
      <PageHeader title="Perfil & Ajustes" />
      <main className="flex flex-col gap-7 px-4 pt-1">
        <ProfileHeaderCard onEdit={openEditor} />
        <PersonalGoalsSection />
        <InstallAppCard />
        <NotificationSettingsCard />
        <AccountLinksCard
          onEditProfile={openEditor}
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenChangelog={() => setShowChangelog(true)}
        />
      </main>
      {editing && profile && <EditProfileSheet profile={profile} color={me.color} onClose={() => setEditing(false)} />}
      {showTutorial && <LazyOnboarding mode="review" onClose={() => setShowTutorial(false)} />}
      {showChangelog && <ChangelogSheet onClose={() => setShowChangelog(false)} />}
    </>
  )
}
