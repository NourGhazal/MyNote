export type AuthRouteDecision = 'allow' | 'login' | 'home'

export function decideAuthRoute(path: string, userId: string | null): AuthRouteDecision {
  if (path === '/katbketab' || path === '/wedding') return 'allow'
  if (path === '/login') return userId ? 'home' : 'allow'
  return userId ? 'allow' : 'login'
}
