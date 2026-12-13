import { useQuery } from '@tanstack/react-query'
import { useRequiredUser } from '@/contexts/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import { getPastChallenges } from '@/services/history.service'

export function useChallengeHistory() {
  const user = useRequiredUser()
  return useQuery({ queryKey: queryKeys.challengeHistory(user.id), queryFn: getPastChallenges })
}
