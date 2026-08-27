export function useCurrentFeed() {
  const config = useRuntimeConfig()
  const feedId = computed(() => config.public.firebaseFeedId.trim() || 'shared')

  return { feedId: readonly(feedId) }
}
