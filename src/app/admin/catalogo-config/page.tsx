import { redirect } from 'next/navigation';

export default function AdminCatalogoConfigRedirectPage() {
  redirect('/admin/productos?view=rules');
}
