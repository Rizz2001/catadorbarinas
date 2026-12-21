'use client';

import React, { useState } from 'react';
import { HelpCircle, Save, Trash2 } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { FaqItem } from '@/types';

interface FaqItemsManagerProps {
  faqs: FaqItem[];
  onAdd: (faq: Partial<FaqItem>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function FaqItemsManager({ faqs, onAdd, onDelete }: FaqItemsManagerProps) {
  const [faqCategory, setFaqCategory] = useState('Compras por Unidad y Caja');
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQuestion.trim() || !faqAnswer.trim()) return;
    setSaving(true);
    try {
      await onAdd({
        categoria: faqCategory,
        pregunta: faqQuestion.trim(),
        respuesta: faqAnswer.trim(),
        orden: faqs.length + 1,
        activo: true,
      });
      setFaqQuestion('');
      setFaqAnswer('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 text-xs">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs"
      >
        <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
          <HelpCircle className="h-4 w-4 text-catador-blue" strokeWidth={1.5} /> Agregar Pregunta Frecuente
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={faqCategory}
            onChange={(e) => setFaqCategory(e.target.value)}
            placeholder="Categoría (Ej: Pagos y Tasa BCV)"
            className="rounded-xl border border-slate-200 p-2.5 text-slate-900"
          />
          <input
            type="text"
            required
            value={faqQuestion}
            onChange={(e) => setFaqQuestion(e.target.value)}
            placeholder="Pregunta frecuente..."
            className="sm:col-span-2 rounded-xl border border-slate-200 p-2.5 text-slate-900"
          />
        </div>
        <textarea
          rows={2}
          required
          value={faqAnswer}
          onChange={(e) => setFaqAnswer(e.target.value)}
          placeholder="Respuesta detallada para el cliente..."
          className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900"
        />
        <Button
          type="submit"
          label="Publicar Pregunta"
          variant="primary"
          isLoading={saving}
          icon={<Save className="h-4 w-4" strokeWidth={1.5} />}
        />
      </form>

      <div className="space-y-2.5">
        {faqs.map((f) => (
          <div
            key={f.id}
            className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start justify-between gap-3"
          >
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-catador-amber">
                {f.categoria}
              </span>
              <h4 className="font-extrabold text-slate-900">{f.pregunta}</h4>
              <p className="text-slate-600">{f.respuesta}</p>
            </div>
            <button
              type="button"
              onClick={() => void onDelete(f.id)}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
