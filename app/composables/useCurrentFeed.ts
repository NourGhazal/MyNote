export function useCurrentFeed() {
  const auth = useAuth()
  const feedId = computed(() => auth.state.value.profile?.feedId ?? '')

  return { feedId: readonly(feedId) }
}
