import { redirect } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import { getAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  // Second line of defence: middleware already blocks unauthenticated visitors.
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  const settings = await getSettings();

  return (
    <AdminShell businessName={settings.businessName} adminName={admin.name}>
      {children}
    </AdminShell>
  );
}
