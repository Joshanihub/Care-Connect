import { AuthProvider } from '@/contexts/auth-context'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-white">
        {children}
      </div>
    </AuthProvider>
  )
}
