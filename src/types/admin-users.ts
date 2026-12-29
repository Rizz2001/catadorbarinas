import { Database } from '@/types/supabase';

export type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

export interface AdminUserView extends PerfilRow {
  email?: string | null;
  auth_provider?: string;
  email_confirmed_at?: string | null;
  total_pedidos?: number;
  is_duplicate_identity?: boolean;
  duplicate_reason?: string | null;
}
