import React from 'react';
import { Printer } from 'lucide-react';
import Modal from './Modal';

interface PrintDocumentModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  documentNumber: string;
  children: React.ReactNode;
}

export default function PrintDocumentModal({
  open,
  onClose,
  title,
  documentNumber,
  children,
}: PrintDocumentModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={`${title} · ${documentNumber}`} maxWidth="2xl">
      <div className="print-area space-y-4 text-xs text-zinc-900 dark:text-zinc-100">
        <div className="flex items-start justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div>
            <div className="text-base font-bold">VortexERP · Centro de Distribución CD-01</div>
            <div className="text-[11px] text-zinc-500">
              Documento operativo oficial · {title}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-sm font-bold">{documentNumber}</div>
            <div className="text-[11px] text-zinc-500">
              Emitido: {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>

        {children}
      </div>

      <div className="no-print mt-5 flex justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
        >
          Cerrar
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
        >
          <Printer className="h-3.5 w-3.5" />
          Imprimir / PDF
        </button>
      </div>
    </Modal>
  );
}
