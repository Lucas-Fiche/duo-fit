import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRequiredUser } from '@/contexts/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import {
  disablePush,
  enablePush,
  getCurrentSubscription,
  getPushSupport,
  sendTestPush,
  syncPushSubscription,
} from '@/services/push.service'

export type PushStatus = 'not-configured' | 'unsupported' | 'ios-needs-install' | 'denied' | 'enabled' | 'disabled'

/** Estado das notificações NESTE aparelho + ações de ativar, desativar e testar. */
export function usePushNotifications() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  const support = getPushSupport()
  const key = queryKeys.pushDevice(user.id)

  const device = useQuery({
    queryKey: key,
    enabled: support === 'supported',
    queryFn: async () => {
      const subscription = await getCurrentSubscription()
      // Mantém o banco em dia (ex.: outra conta usou este navegador antes).
      if (subscription) await syncPushSubscription(subscription)
      return { subscribed: Boolean(subscription) }
    },
  })

  const refresh = () => queryClient.invalidateQueries({ queryKey: key })
  const enable = useMutation({ mutationFn: enablePush, onSettled: refresh })
  const disable = useMutation({ mutationFn: disablePush, onSettled: refresh })
  const test = useMutation({ mutationFn: sendTestPush })

  function getStatus(): PushStatus {
    if (support !== 'supported') return support
    if (Notification.permission === 'denied') return 'denied'
    return device.data?.subscribed && Notification.permission === 'granted' ? 'enabled' : 'disabled'
  }

  return { status: getStatus(), isLoading: device.isLoading, enable, disable, test }
}
