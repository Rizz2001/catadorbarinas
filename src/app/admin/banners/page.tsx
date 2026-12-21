import { redirect } from 'next/navigation';

export default function AdminBannersRedirectPage() {
  redirect('/admin/inicio?tab=banners');
}
