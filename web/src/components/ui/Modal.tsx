import React from 'react';

export interface ModalProps {
  aberto: boolean;
  titulo: string;
  onFechar: () => void;
  largura?: string;
  children: React.ReactNode;
}

export default function Modal({
  aberto,
  titulo,
  onFechar,
  children,
  largura = 'max-w-lg',
}: ModalProps) {
  if (!aberto) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
      <div className='absolute inset-0 bg-black/40' onClick={onFechar} />
      <div
        className={`relative w-full ${largura} rounded-xl bg-white p-6 shadow-xl`}
      >
        <div className='mb-4 flex items-center justify-between'>
          <h2 className='text-lg font-semibold text-slate-900'>{titulo}</h2>
          <button
            onClick={onFechar}
            className='rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
