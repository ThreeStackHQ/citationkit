import { auth } from '@/auth'
import { NextResponse } from 'next/server'

// SEC-002 FIX: Extended matcher to cover all dashboard routes
// /prompts, /competitors, /settings were previously unprotected at middleware level
// (server-side auth checks in layout are defense-in-depth, not the only protection)
const PROTECTED_PREFIXES = ['/dashboard', '/billing', '/prompts', '/competitors', '/settings']

export default auth((req) => {
  const { pathname } = req.nextUrl

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))

  if (isProtected && !req.auth) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/billing/:path*',
    '/prompts/:path*',
    '/competitors/:path*',
    '/settings/:path*',
  ],
}
