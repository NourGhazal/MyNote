import { decideAuthRoute } from '~/utils/auth-routing'

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server || !to.matched.length || to.path === '/katbketab' || to.path === '/wedding') return

  const auth = useAuth()
  await auth.initialize()
  const decision = decideAuthRoute(to.path, auth.state.value.userId)

  if (decision === 'login') return navigateTo('/login')
  if (decision === 'home') return navigateTo('/')
})
