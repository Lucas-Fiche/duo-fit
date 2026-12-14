import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useMyProfile } from '@/hooks/useProfile'
import { AccountLinksCard } from './AccountLinksCard'
import { EditProfileSheet } from './EditProfileSheet'
import { InstallAppCard } from './install/InstallAppCard'
import { NotificationSettingsCard } from './NotificationSettingsCard'
import { ProfileHeaderCard } from './ProfileHeaderCard'

/** Perfil & Ajustes (print 7). */
export function ProfilePage() {
  const { me } = useChallenge()
  const { data: profile } = useMyProfile()
  const [editing, setEditing] = useState(false)
  const openEditor = () => setEditing(true)

  return (
    <>
      <PageHeader title="Perfil & Ajustes" />
      <main className="flex flex-col gap-7 px-4 pt-1">
        <ProfileHeaderCard onEdit={openEditor} />
        <InstallAppCard />
        <NotificationSettingsCard />
        <AccountLinksCard onEditProfile={openEditor} />
      </main>
      {editing && profile && <EditProfileSheet profile={profile} color={me.color} onClose={() => setEditing(false)} />}
    </>
  )
}
