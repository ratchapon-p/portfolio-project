import type { SessionUser } from '../users'

declare module '#auth-utils' {
  interface User extends SessionUser {}
}

export {}
