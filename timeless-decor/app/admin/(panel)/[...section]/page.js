import AdminWorkspace from '@/components/admin/AdminWorkspace';

export const dynamic = 'force-dynamic';

export default async function AdminSectionPage({ params }) {
  const { section } = await params;
  return <AdminWorkspace section={section} />;
}
