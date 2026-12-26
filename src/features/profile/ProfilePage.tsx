import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { MASCOT_IMAGES } from '@/components/brand/mascotImages'
import { PageHeader } from '@/components/layout/PageHeader'
import { useChallenge } from '@/contexts/ChallengeContext'
import { LazyOnboarding } from '@/features/onboarding/LazyOnboarding'
import { useMyProfile } from '@/hooks/useProfile'
import { whenIdle } from '@/lib/idle'
import { preloadImages } from '@/lib/preloadImages'
import { AccountLinksCard } from './AccountLinksCard'
import { ChangelogSheet } from './ChangelogSheet'
import { EditProfileSheet } from './EditProfileSheet'
import { InstallAppCard } from './install/InstallAppCard'
import { NotificationSettingsCard } from './NotificationSettingsCard'
import { ProfileHeaderCard } from './ProfileHeaderCard'

/** Perfil & Ajustes (print 7). */
export function ProfilePage() {
  const { me } = useChallenge()
  const { data: profile } = useMyProfile()
  // Editar perfil aberto fica na URL: o check-in de água abre com ?editar=1.
  const [searchParams, setSearchParams] = useSearchParams()
  const editing = searchParams.get('editar') === '1'
  function setEditing(open: boolean) {
    setSearchParams(open ? { editar: '1' } : {}, { replace: true })
  }
  const openEditor = () => setEditing(true)
  // Rever o tutorial: modo revisão, não mexe no registro de "visto".
  const [showTutorial, setShowTutorial] = useState(false)
  const [showChangelog, setShowChangelog] = useState(false)
  // O mascote do Editar Perfil já fica pronto: ao abrir, ele aparece junto com o resto.
  useEffect(() => whenIdle(() => preloadImages([MASCOT_IMAGES['edit-profile'].src])), [])

  return (
    <>
      <PageHeader title="Perfil & Ajustes" />
      <main className="flex flex-col gap-7 px-4 pt-1">
        <ProfileHeaderCard onEdit={openEditor} />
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
