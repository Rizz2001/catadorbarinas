import { getSupabaseAdmin } from '@/lib/supabase/server';
import { hasValidGpsCoordinates } from '@/lib/delivery';
import { OrderError, getOrderById } from '@/services/order.service';
import type {
  PedidoConDetalles,
  PedidoItemRow,
  PedidoRow,
  RepartidorResumen,
  RepartidorUbicacionRow,
} from '@/types/supabase';

export interface DriverBoardData {
  activeOrder: PedidoConDetalles | null;
  availableOrders: PedidoConDetalles[];
  recentDelivered: PedidoConDetalles[];
}

export interface UpsertDriverLocationInput {
  repartidorId: string;
  pedidoId?: string | null;
  latitud: number;
  longitud: number;
  precisionMetros?: number | null;
  velocidad?: number | null;
  heading?: number | null;
}

async function hydrateDriverOrders(pedidos: PedidoRow[]): Promise<PedidoConDetalles[]> {
  if (pedidos.length === 0) return [];
  const supabaseAdmin = getSupabaseAdmin();
  const orderIds = pedidos.map((p) => p.id);

  const [itemsRes, pagosRes] = await Promise.all([
    supabaseAdmin.from('pedido_items').select('*').in('pedido_id', orderIds),
    supabaseAdmin
      .from('pagos_pedido')
      .select('id, pedido_id, metodo_pago, monto_usd, monto_ves, billete_pago_usd, vuelto_calculado_usd, estado, created_at, updated_at')
      .in('pedido_id', orderIds),
  ]);

  if (itemsRes.error) {
    throw new OrderError('Error cargando artículos de los pedidos.', 500);
  }

  const itemsByOrder = new Map<string, PedidoItemRow[]>();
  for (const item of (itemsRes.data || []) as PedidoItemRow[]) {
    const list = itemsByOrder.get(item.pedido_id) || [];
    list.push(item);
    itemsByOrder.set(item.pedido_id, list);
  }

  const pagoByOrder = new Map<string, PedidoConDetalles['pago']>();
  for (const pago of (pagosRes.data || []) as Array<NonNullable<PedidoConDetalles['pago']>>) {
    pagoByOrder.set(pago.pedido_id, pago);
  }

  return pedidos.map((pedido) => ({
    ...pedido,
    items: itemsByOrder.get(pedido.id) || [],
    pago: pagoByOrder.get(pedido.id),
  }));
}

export async function getDriverBoard(repartidorId: string): Promise<DriverBoardData> {
  const supabaseAdmin = getSupabaseAdmin();

  const [activeRes, availableRes, deliveredRes] = await Promise.all([
    supabaseAdmin
      .from('pedidos')
      .select('*')
      .eq('repartidor_id', repartidorId)
      .in('estado_pedido', ['recibido', 'preparando', 'en_camino'])
      .order('asignado_at', { ascending: false })
      .limit(1),
    supabaseAdmin
      .from('pedidos')
      .select('*')
      .eq('tipo_entrega', 'delivery')
      .eq('requiere_piloto', true)
      .is('repartidor_id', null)
      .in('estado_pedido', ['recibido', 'preparando'])
      .order('created_at', { ascending: true }),
    supabaseAdmin
      .from('pedidos')
      .select('*')
      .eq('repartidor_id', repartidorId)
      .eq('estado_pedido', 'entregado')
      .order('entregado_at', { ascending: false })
      .limit(10),
  ]);

  if (activeRes.error || availableRes.error || deliveredRes.error) {
    throw new OrderError('Error consultando la cola de entregas del piloto.', 500);
  }

  const [activeHydrated, availableHydrated, deliveredHydrated] = await Promise.all([
    hydrateDriverOrders((activeRes.data || []) as PedidoRow[]),
    hydrateDriverOrders((availableRes.data || []) as PedidoRow[]),
    hydrateDriverOrders((deliveredRes.data || []) as PedidoRow[]),
  ]);

  return {
    activeOrder: activeHydrated[0] ?? null,
    availableOrders: availableHydrated,
    recentDelivered: deliveredHydrated,
  };
}

export async function claimOrderByDriver(
  pedidoId: string,
  repartidorId: string
): Promise<PedidoConDetalles> {
  const supabaseAdmin = getSupabaseAdmin();

  const { data: currentActive, error: activeCheckErr } = await supabaseAdmin
    .from('pedidos')
    .select('id, numero_orden')
    .eq('repartidor_id', repartidorId)
    .in('estado_pedido', ['recibido', 'preparando', 'en_camino'])
    .limit(1);

  if (activeCheckErr) {
    throw new OrderError('No se pudo validar tu disponibilidad actual.', 500);
  }

  if (currentActive && currentActive.length > 0) {
    const activeNum = (currentActive[0] as { numero_orden: string }).numero_orden;
    throw new OrderError(
      `Ya tienes el pedido #${activeNum} en curso. Márcalo como entregado antes de tomar otro.`,
      409
    );
  }

  const now = new Date().toISOString();
  const { data: claimed, error: claimErr } = await supabaseAdmin
    .from('pedidos')
    .update({
      repartidor_id: repartidorId,
      asignado_at: now,
      updated_at: now,
    })
    .eq('id', pedidoId)
    .is('repartidor_id', null)
    .eq('requiere_piloto', true)
    .eq('tipo_entrega', 'delivery')
    .in('estado_pedido', ['recibido', 'preparando'])
    .select('id')
    .maybeSingle();

  if (claimErr) {
    throw new OrderError(`No se pudo tomar el pedido: ${claimErr.message}`, 500);
  }

  if (!claimed) {
    throw new OrderError(
      'Este pedido ya fue tomado por otro piloto o ya no requiere despacho.',
      409
    );
  }

  const hydrated = await getOrderById(pedidoId);
  if (!hydrated) {
    throw new OrderError('Pedido no encontrado tras la asignación.', 404);
  }

  return hydrated;
}

export async function updateDriverOrderStatus(
  pedidoId: string,
  repartidorId: string,
  nextStatus: 'en_camino' | 'entregado'
): Promise<PedidoConDetalles> {
  const supabaseAdmin = getSupabaseAdmin();

  const { data: existing, error: fetchErr } = await supabaseAdmin
    .from('pedidos')
    .select('id, repartidor_id, estado_pedido, tipo_entrega')
    .eq('id', pedidoId)
    .maybeSingle();

  if (fetchErr) {
    throw new OrderError('Error consultando el pedido.', 500);
  }
  if (!existing) {
    throw new OrderError('Pedido no encontrado.', 404);
  }

  const orderRow = existing as Pick<
    PedidoRow,
    'id' | 'repartidor_id' | 'estado_pedido' | 'tipo_entrega'
  >;

  if (orderRow.repartidor_id !== repartidorId) {
    throw new OrderError('Este pedido no está asignado a tu cuenta de piloto.', 403);
  }

  if (nextStatus === 'en_camino') {
    if (orderRow.estado_pedido !== 'recibido' && orderRow.estado_pedido !== 'preparando') {
      throw new OrderError(
        'Solo puedes marcar "En camino" cuando el pedido está recibido o en bodegón.',
        409
      );
    }
  } else if (nextStatus === 'entregado') {
    if (orderRow.estado_pedido !== 'en_camino') {
      throw new OrderError(
        'Marca primero la casilla "En camino" antes de marcar el pedido como entregado.',
        409
      );
    }
  }

  const now = new Date().toISOString();
  const patch: Partial<PedidoRow> = {
    estado_pedido: nextStatus,
    updated_at: now,
    ...(nextStatus === 'en_camino' ? { en_camino_at: now } : { entregado_at: now }),
  };

  const { error: updateErr } = await supabaseAdmin
    .from('pedidos')
    .update(patch)
    .eq('id', pedidoId)
    .eq('repartidor_id', repartidorId);

  if (updateErr) {
    throw new OrderError(`No se pudo actualizar el estado: ${updateErr.message}`, 500);
  }

  if (nextStatus === 'entregado') {
    await supabaseAdmin
      .from('repartidor_ubicaciones')
      .update({ pedido_id: null, updated_at: now })
      .eq('repartidor_id', repartidorId)
      .eq('pedido_id', pedidoId);
  }

  const hydrated = await getOrderById(pedidoId);
  if (!hydrated) {
    throw new OrderError('Pedido no encontrado.', 404);
  }
  return hydrated;
}

export async function upsertDriverLocation(
  input: UpsertDriverLocationInput
): Promise<RepartidorUbicacionRow> {
  if (!hasValidGpsCoordinates(input.latitud, input.longitud)) {
    throw new OrderError('Coordenadas GPS inválidas.', 400);
  }

  const supabaseAdmin = getSupabaseAdmin();
  let validatedOrderId: string | null = null;

  if (input.pedidoId) {
    const { data: activeOrder } = await supabaseAdmin
      .from('pedidos')
      .select('id')
      .eq('id', input.pedidoId)
      .eq('repartidor_id', input.repartidorId)
      .in('estado_pedido', ['recibido', 'preparando', 'en_camino'])
      .maybeSingle();
    validatedOrderId = (activeOrder as { id: string } | null)?.id ?? null;
  }

  const now = new Date().toISOString();
  const { data, error } = await supabaseAdmin
    .from('repartidor_ubicaciones')
    .upsert(
      {
        repartidor_id: input.repartidorId,
        pedido_id: validatedOrderId,
        latitud: Number(input.latitud.toFixed(6)),
        longitud: Number(input.longitud.toFixed(6)),
        precision_metros: input.precisionMetros ?? null,
        velocidad: input.velocidad ?? null,
        heading: input.heading ?? null,
        updated_at: now,
      },
      { onConflict: 'repartidor_id' }
    )
    .select('*')
    .single();

  if (error || !data) {
    throw new OrderError(
      `No se pudo actualizar la ubicación GPS: ${error?.message || 'error interno'}`,
      500
    );
  }

  return data as RepartidorUbicacionRow;
}

export async function getDriversDirectoryForAdmin(): Promise<RepartidorResumen[]> {
  const supabaseAdmin = getSupabaseAdmin();

  const [driversRes, activeOrdersRes] = await Promise.all([
    supabaseAdmin
      .from('perfiles')
      .select('id, nombre, telefono')
      .eq('rol', 'repartidor')
      .or('suspendido.is.null,suspendido.eq.false')
      .order('nombre', { ascending: true }),
    supabaseAdmin
      .from('pedidos')
      .select('repartidor_id, numero_orden')
      .not('repartidor_id', 'is', null)
      .in('estado_pedido', ['recibido', 'preparando', 'en_camino']),
  ]);

  if (driversRes.error) {
    throw new OrderError('Error consultando la lista de pilotos.', 500);
  }

  const activeByDriver = new Map<string, string>();
  for (const row of (activeOrdersRes.data || []) as Array<{
    repartidor_id: string | null;
    numero_orden: string;
  }>) {
    if (row.repartidor_id) {
      activeByDriver.set(row.repartidor_id, row.numero_orden);
    }
  }

  return ((driversRes.data || []) as Array<{
    id: string;
    nombre: string;
    telefono: string | null;
  }>).map((driver) => {
    const activeNumber = activeByDriver.get(driver.id) ?? null;
    return {
      id: driver.id,
      nombre: driver.nombre,
      telefono: driver.telefono,
      activo_en_ruta: Boolean(activeNumber),
      pedido_activo_numero: activeNumber,
    };
  });
}
