export { default } from 'next-auth/middleware'

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/viajes/:path*',
    '/liquidaciones/:path*',
    '/conductores/:path*',
    '/reportes/:path*',
  ],
}
