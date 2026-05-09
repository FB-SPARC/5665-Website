import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/admin/AdminSidebar'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) redirect('/admin/login')

  return (
    <div
      style={{ background: '#f9fafb', color: '#111827', minHeight: '100vh' }}
      className="flex"
    >
      <AdminSidebar email={session.user.email ?? ''} />
      <main className="flex-1 p-8 overflow-auto" style={{ color: '#111827' }}>
        {children}
      </main>
    </div>
  )
}
