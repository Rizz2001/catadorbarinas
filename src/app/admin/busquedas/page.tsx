'use client';

import { useEffect, useMemo, useState } from 'react';
import { Loader2, RefreshCw, Search, Trash2 } from 'lucide-react';
import { AdminPageHeader, Switch } from '@/components/admin/ui';
import { SearchLogsSummaryCards } from '@/components/admin/SearchLogsSummaryCards';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { useToast } from '@astryxdesign/core/Toast';
import { SearchLogEntry } from '@/types';
import { clearSearchLogs, getSearchLogs } from '@/services/cms.service';

export default function AdminBusquedasPage() {
  const showToast = useToast();
  const [logs, setLogs] = useState<SearchLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [onlyRegistered, setOnlyRegistered] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadLogs = async () => {
    setLoading(true);
    try {
      setLogs(await getSearchLogs(300));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getSearchLogs(300).then((data) => {
      if (active) {
        setLogs(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredLogs = useMemo(
    () => (onlyRegistered ? logs.filter((l) => Boolean(l.usuario_id || l.usuario_email || l.usuario_nombre)) : logs),
    [logs, onlyRegistered]
  );

  const registeredCount = useMemo(
    () => logs.filter((l) => Boolean(l.usuario_id || l.usuario_email || l.usuario_nombre)).length,
    [logs]
  );

  const zeroResultsCount = useMemo(() => logs.filter((l) => l.resultados_count === 0).length, [logs]);

  const topTerms = useMemo(() => {
    const counts = new Map<string, { term: string; count: number }>();
    filteredLogs.forEach((l) => {
      const key = l.termino_normalizado || l.termino.toLowerCase();
      const prev = counts.get(key);
      counts.set(key, { term: prev?.term || l.termino, count: (prev?.count || 0) + 1 });
    });
    return Array.from(counts.values()).sort((a, b) => b.count - a.count).slice(0, 8);
  }, [filteredLogs]);

  const zeroResultTerms = useMemo(() => {
    const map = new Map<string, { term: string; count: number }>();
    filteredLogs
      .filter((l) => l.resultados_count === 0)
      .forEach((l) => {
        const key = l.termino_normalizado || l.termino.toLowerCase();
        const prev = map.get(key);
        map.set(key, { term: prev?.term || l.termino, count: (prev?.count || 0) + 1 });
      });
    return Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 8);
  }, [filteredLogs]);

  return (
    <main className="p-4 sm:p-6 space-y-5 max-w-6xl min-w-0">
      <AdminPageHeader
        section="Inteligencia Comercial"
        title="Búsquedas de Clientes"
        description="Registro de términos buscados y detección de productos solicitados sin stock."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5">
              <Switch label="Solo Registrados" size="sm" labelPosition="start" value={onlyRegistered} onChange={setOnlyRegistered} />
            </div>
            <Button label="Actualizar" variant="secondary" size="sm" icon={<RefreshCw className="h-3.5 w-3.5" />} isLoading={loading} onClick={() => void loadLogs()} />
            {logs.length > 0 && (
              <Button label="Limpiar" variant="destructive" size="sm" icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setConfirmClearOpen(true)} />
            )}
          </div>
        }
      />

      <SearchLogsSummaryCards
        totalLogs={logs.length}
        registeredCount={registeredCount}
        zeroResultsCount={zeroResultsCount}
        topTerms={topTerms}
        zeroResultTerms={zeroResultTerms}
      />

      <section className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
          <h3 className="text-xs font-extrabold text-slate-900 tabular-nums">
            Bitácora de Búsquedas ({filteredLogs.length})
          </h3>
        </div>

        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-catador-blue" />
            <span>Cargando bitácora...</span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-8">
            <EmptyState isCompact icon={<Search className="h-8 w-8 text-slate-400" />} title="No hay registros de búsquedas" description="No se encontraron términos registrados para el filtro seleccionado." />
          </div>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-black text-slate-900 text-sm">&ldquo;{log.termino}&rdquo;</span>
                    <Badge variant={log.resultados_count > 0 ? 'success' : 'error'} label={`${log.resultados_count} resultados`} />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Cliente: <strong className="text-slate-800">{log.usuario_nombre || log.usuario_email || 'Visitante Web'}</strong>
                    {log.usuario_email && log.usuario_nombre ? ` (${log.usuario_email})` : ''}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {new Date(log.created_at).toLocaleString('es-VE')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <AlertDialog
        isOpen={confirmClearOpen}
        onOpenChange={(open) => { if (!open && !clearing) setConfirmClearOpen(false); }}
        title="Vaciar Bitácora de Búsquedas"
        description="Se eliminará todo el historial de búsquedas registrado. Esta acción no afectará los productos del catálogo."
        cancelLabel="Cancelar"
        actionLabel="Vaciar Bitácora"
        actionVariant="destructive"
        isActionLoading={clearing}
        onAction={async () => {
          setClearing(true);
          try {
            await clearSearchLogs();
            await loadLogs();
            showToast({ body: 'Bitácora de búsquedas vaciada correctamente.' });
            setConfirmClearOpen(false);
          } finally {
            setClearing(false);
          }
        }}
      />
    </main>
  );
}
