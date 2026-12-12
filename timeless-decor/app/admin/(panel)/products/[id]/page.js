import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import ProductForm from '@/components/admin/ProductForm';
import { getProductById } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit product' };

export default async function EditProductPage({ params }) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  const product = await getProductById(id);
  if (!product) notFound();

  return (
    <>
      <PageHeader title="Edit product" description={product.name} />
      <ProductForm product={product} />
    </>
  );
}
