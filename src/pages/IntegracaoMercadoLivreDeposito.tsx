import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { ArrowLeft } from 'lucide-react';

interface SupplierData {
  id: string;
  name: string;
  address: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export const IntegracaoMercadoLivreDeposito = () => {
  const { theme } = useTheme();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const fornecedorId = searchParams.get('fornecedor');

  const suppliers: Record<string, SupplierData> = {
    'smart-tech': {
      id: 'smart-tech',
      name: 'Smart Tech',
      address: 'Rua da Tecnologia, 1500 – Sala 12',
      street: 'São Paulo',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310-100',
    },
    'drop-auto-pecas': {
      id: 'drop-auto-pecas',
      name: 'Drop Auto Peças',
      address: 'Av. Paulista, 2500 – Galpão 03',
      street: 'São Paulo',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310-300',
    },
    'mix-variedades': {
      id: 'mix-variedades',
      name: 'Mix Variedades',
      address: 'Rua das Flores, 890 – Loja 05',
      street: 'São Paulo',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '04567-000',
    },
    'drop-rio': {
      id: 'drop-rio',
      name: 'Drop Rio',
      address: 'Rua Exemplo, 100 – Sala 01',
      street: 'Rio de Janeiro',
      city: 'Rio de Janeiro',
      state: 'RJ',
      zipCode: '20000-000',
    },
    'envio-nacional': {
      id: 'envio-nacional',
      name: 'Envio Nacional',
      address: 'Av. Atlântica, 3000 – Depósito 2B',
      street: 'Rio de Janeiro',
      city: 'Rio de Janeiro',
      state: 'RJ',
      zipCode: '22070-001',
    },
  };

  const handleMercadoLivreAuth = () => {
    const clientId = '1342791342323203';
    const redirectUri = 'https://jctglncanlminsravntm.supabase.co/functions/v1/auth-mercadolivre';

    const authUrl = `https://auth.mercadolivre.com.br/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}`;

    window.location.href = authUrl;
  };

  if (!fornecedorId || !suppliers[fornecedorId]) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div
          className={`rounded-xl border p-8 text-center ${
            theme === 'dark'
              ? 'bg-slate-800/40 border-slate-700/50'
              : 'bg-white border-slate-200'
          }`}
        >
          <h1
            className={`text-2xl font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}
          >
            Fornecedor não selecionado
          </h1>
          <p
            className={`text-base mb-6 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            Por favor, selecione um fornecedor antes de continuar.
          </p>
          <button
            onClick={() => navigate('/integracoes/mercado-livre')}
            className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg shadow-blue-500/30"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  const supplier = suppliers[fornecedorId];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1
          className={`text-3xl font-bold mb-4 tracking-tight ${
            theme === 'dark' ? 'text-white' : 'text-slate-900'
          }`}
        >
          Add Mercado Livre
        </h1>
      </div>

      <div
        className={`rounded-xl border p-6 ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/50'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="text-center mb-4">
          <h2
            className={`text-lg font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}
          >
            Escolhido: {supplier.name}
          </h2>
          <p
            className={`text-sm ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {supplier.address} – {supplier.city} – {supplier.state} – CEP{' '}
            {supplier.zipCode}
          </p>
        </div>

        <div className="flex justify-center mb-6">
          <button
            onClick={() => navigate('/integracoes/mercado-livre')}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${
              theme === 'dark'
                ? 'text-blue-400 hover:text-blue-300'
                : 'text-blue-600 hover:text-blue-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Escolher outro depósito
          </button>
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleMercadoLivreAuth}
            className="bg-[#FFE600] hover:bg-[#FFF066] text-slate-900 px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-3"
          >
            <svg
              viewBox="0 0 48 48"
              className="w-8 h-8"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M24 0C10.745 0 0 10.745 0 24s10.745 24 24 24 24-10.745 24-24S37.255 0 24 0z"
                fill="#FFE600"
              />
              <path
                d="M32.5 24c0 4.694-3.806 8.5-8.5 8.5s-8.5-3.806-8.5-8.5 3.806-8.5 8.5-8.5 8.5 3.806 8.5 8.5z"
                fill="#2D3277"
              />
              <path
                d="M24 28.5c2.485 0 4.5-2.015 4.5-4.5s-2.015-4.5-4.5-4.5-4.5 2.015-4.5 4.5 2.015 4.5 4.5 4.5z"
                fill="#FFE600"
              />
              <path
                d="M17 14.5l-3.5 3.5M31 14.5l3.5 3.5M14.5 31l3.5-3.5M33.5 31l-3.5-3.5"
                stroke="#2D3277"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            Conectar com Mercado Livre
          </button>
        </div>
      </div>

      <div
        className={`rounded-xl border p-4 ${
          theme === 'dark'
            ? 'bg-blue-950/30 border-blue-900/50'
            : 'bg-blue-50 border-blue-200'
        }`}
      >
        <p
          className={`text-sm text-center ${
            theme === 'dark' ? 'text-blue-300' : 'text-blue-800'
          }`}
        >
          Você será redirecionado para o Mercado Livre para autorizar a
          integração com sua conta.
        </p>
      </div>
    </div>
  );
};
