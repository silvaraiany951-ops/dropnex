import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { ChevronRight } from 'lucide-react';

interface Supplier {
  id: string;
  name: string;
  location: string;
}

export const IntegracaoMercadoLivre = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [selectedSupplier, setSelectedSupplier] = useState<string>('');

  const suppliers: Supplier[] = [
    { id: 'smart-tech', name: 'Smart Tech', location: 'SP' },
    { id: 'drop-auto-pecas', name: 'Drop Auto Peças', location: 'SP' },
    { id: 'mix-variedades', name: 'Mix Variedades', location: 'SP' },
    { id: 'drop-rio', name: 'Drop Rio', location: 'RJ' },
    { id: 'envio-nacional', name: 'Envio Nacional', location: 'RJ' },
  ];

  const handleContinue = () => {
    if (selectedSupplier) {
      navigate(`/integracoes/mercado-livre/deposito?fornecedor=${selectedSupplier}`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1
          className={`text-3xl font-bold mb-2 tracking-tight ${
            theme === 'dark' ? 'text-white' : 'text-slate-900'
          }`}
        >
          Integração Mercado Livre
        </h1>
        <p
          className={`text-base ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          Selecione o depósito / fornecedor para vincular sua conta Mercado Livre.
        </p>
      </div>

      <div
        className={`rounded-xl border p-6 ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/50'
            : 'bg-white border-slate-200'
        }`}
      >
        <h2
          className={`text-lg font-semibold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-slate-900'
          }`}
        >
          Fornecedores Disponíveis
        </h2>

        <div className="space-y-3">
          {suppliers.map((supplier) => (
            <label
              key={supplier.id}
              className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all ${
                selectedSupplier === supplier.id
                  ? theme === 'dark'
                    ? 'bg-blue-950/30 border-blue-500/50 shadow-lg shadow-blue-500/20'
                    : 'bg-blue-50 border-blue-500 shadow-lg shadow-blue-500/20'
                  : theme === 'dark'
                  ? 'bg-slate-800/20 border-slate-700/50 hover:border-slate-600/50'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                type="radio"
                name="supplier"
                value={supplier.id}
                checked={selectedSupplier === supplier.id}
                onChange={(e) => setSelectedSupplier(e.target.value)}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500 focus:ring-2"
              />
              <div className="flex-1">
                <span
                  className={`font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {supplier.name}
                </span>
                <span
                  className={`ml-2 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                  }`}
                >
                  – {supplier.location}
                </span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleContinue}
          disabled={!selectedSupplier}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
            selectedSupplier
              ? 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-500/30'
              : 'bg-slate-400 text-slate-200 cursor-not-allowed'
          }`}
        >
          Continuar
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
