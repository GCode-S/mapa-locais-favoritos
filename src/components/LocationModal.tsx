import { useState, useEffect } from 'react';
import { useMapStore } from '../store/useMapStore';

type ModalData = {
  name?: string;
  category?: string;
  notes?: string;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: { name: string; category?: string; notes?: string }) => void;
  defaultValue?: string | ModalData;
};

export default function LocationModal({
  isOpen,
  onClose,
  onSave,
  defaultValue = '',
}: Props) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');
  const theme = useMapStore((s) => s.theme);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        if (typeof defaultValue === 'string') {
          setName('');
          setCategory('');
          setNotes('');
        } else if (typeof defaultValue === 'object' && defaultValue !== null) {
          setName(defaultValue.name || '');
          setCategory(defaultValue.category || '');
          setNotes(defaultValue.notes || '');
        } else {
          setName('');
          setCategory('');
          setNotes('');
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [defaultValue, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-9999 animate-fadeIn">
      <div className={`${
        theme === "light"
          ? "bg-white"
          : "bg-gray-900"
      } w-[90%] md:w-96 rounded-2xl p-6 shadow-2xl animate-scaleIn`}>
        <h2 className={`text-lg font-bold mb-4 ${
          theme === "light"
            ? "text-gray-900"
            : "text-gray-100"
        }`}>
          📍 Local Favorito
        </h2>

        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && name.trim()) {
              onSave({ name: name.trim(), category: category.trim() || undefined, notes: notes.trim() || undefined });
              onClose();
            }
          }}
          placeholder="Digite o nome do local..."
          className={`w-full border-2 p-3 rounded-lg mb-3 transition ${
            theme === "light"
              ? "border-blue-200 bg-white text-gray-900 focus:border-blue-600 focus:outline-none"
              : "border-purple-600 bg-gray-800 text-gray-100 focus:border-purple-400 focus:outline-none"
          }`}
        />

        <input
          value={category}
          onChange={(e) => setCategory(e.target.value.toLowerCase())}
          placeholder="Categoria (ex: Casa, Trabalho, Restaurante)"
          className={`w-full border-2 p-3 rounded-lg mb-3 transition ${
            theme === "light"
              ? "border-blue-100 bg-white text-gray-800 focus:border-blue-500 focus:outline-none"
              : "border-purple-700 bg-gray-800 text-gray-100 focus:border-purple-400 focus:outline-none"
          }`}
        />

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notas (opcional)"
          rows={3}
          className={`w-full border-2 p-3 rounded-lg mb-6 transition resize-none ${
            theme === "light"
              ? "border-blue-100 bg-white text-gray-800 focus:border-blue-500 focus:outline-none"
              : "border-purple-700 bg-gray-800 text-gray-100 focus:border-purple-400 focus:outline-none"
          }`}
        />

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              theme === "light"
                ? "bg-gray-200 text-gray-800 hover:bg-gray-300"
                : "bg-gray-700 text-gray-100 hover:bg-gray-600"
            }`}
          >
            Cancelar
          </button>

          <button
            onClick={() => {
              if (name.trim()) {
                onSave({ name: name.trim(), category: category.trim() || undefined, notes: notes.trim() || undefined });
                onClose();
              }
            }}
            className={`px-6 py-2 rounded-lg font-medium text-white transition ${
              theme === "light"
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-purple-600 hover:bg-purple-700"
            } ${!name.trim() ? "opacity-50 cursor-not-allowed" : ""}`}
            disabled={!name.trim()}
          >
            Salvar
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
        .animate-scaleIn { animation: scaleIn 0.3s ease-out; }
      `}</style>
    </div>
  );
}
