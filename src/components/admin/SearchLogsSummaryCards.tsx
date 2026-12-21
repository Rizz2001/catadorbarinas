'use client';

interface SearchLogsSummaryCardsProps {
  totalLogs: number;
  registeredCount: number;
  zeroResultsCount: number;
  topTerms: Array<{ term: string; count: number }>;
  zeroResultTerms: Array<{ term: string; count: number }>;
}

export function SearchLogsSummaryCards({
  totalLogs,
  registeredCount,
  zeroResultsCount,
  topTerms,
  zeroResultTerms,
}: SearchLogsSummaryCardsProps) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 rounded-xl bg-white border border-slate-200/90 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/90 tabular-nums">
        <div className="p-4">
          <span className="text-[11px] font-semibold text-slate-500 block">Consultas Registradas</span>
          <span className="text-2xl font-black text-slate-900 mt-0.5 block">{totalLogs}</span>
        </div>
        <div className="p-4">
          <span className="text-[11px] font-semibold text-slate-500 block">Búsquedas de Clientes con Cuenta</span>
          <span className="text-2xl font-black text-catador-blue mt-0.5 block">{registeredCount}</span>
        </div>
        <div className="p-4">
          <span className="text-[11px] font-semibold text-slate-500 block">Búsquedas con 0 Resultados</span>
          <span className="text-2xl font-black text-catador-amber mt-0.5 block">{zeroResultsCount}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <section className="bg-white rounded-xl border border-slate-200/90 p-4 space-y-3">
          <h2 className="text-xs font-extrabold text-slate-900">Términos con Mayor Demanda</h2>
          {topTerms.length === 0 ? (
            <p className="text-slate-400">Aún no hay búsquedas registradas.</p>
          ) : (
            <div className="flex flex-wrap gap-2 tabular-nums">
              {topTerms.map((item) => (
                <div key={item.term} className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-900">{item.term}</span>
                  <span className="px-1.5 py-0.5 rounded bg-catador-blue text-white font-black text-[10px]">
                    {item.count}x
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-xl border border-slate-200/90 p-4 space-y-3">
          <h2 className="text-xs font-extrabold text-slate-900">Artículos Buscados Sin Existencia Actual</h2>
          {zeroResultTerms.length === 0 ? (
            <p className="text-slate-400">Todas las búsquedas recientes encontraron stock disponible.</p>
          ) : (
            <div className="flex flex-wrap gap-2 tabular-nums">
              {zeroResultTerms.map((item) => (
                <div key={item.term} className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200">
                  <span className="font-bold text-amber-950">{item.term}</span>
                  <span className="px-1.5 py-0.5 rounded bg-catador-amber text-white font-black text-[10px]">
                    {item.count}x
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
