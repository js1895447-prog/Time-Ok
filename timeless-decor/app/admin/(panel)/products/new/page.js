import PageHeader from '@/components/admin/PageHeader';
import ProductForm from '@/components/admin/ProductForm';

export const metadata = { title: 'Add product' };

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="Add product" description="Fill in the details and upload photos. The product goes live on the website as soon as you save." />
      <ProductForm />
    </>
  );
}
