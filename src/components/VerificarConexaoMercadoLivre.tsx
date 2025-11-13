import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useTheme } from '../contexts/ThemeContext';

interface MercadoLivreToken {
  id: string;
  user_id: string;
  seller_id: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export const VerificarConexaoMercadoLivre = () => {
  const { theme } = useTheme();
  const [token, setToken] = useState<MercadoLivreToken | null>(null);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [response, setResponse] = useState<string>('');
  const [testSuccess, setTestSuccess] = useState<boolean | null>(null);

  useEffect(() => {
    loadToken();
  }, []);

  const loadToken = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('mercadolivre_tokens')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (!error && data && data.length > 0) {
        setToken(data[0]);
      }
    } catch (error) {
      console.error('Error loading token:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setResponse('');
    setTestSuccess(null);

    try {
      const res = await fetch('https://jctglncanlminsravntm.supabase.co/functions/v1/ml-test');
      const result = await res.json();
      setResponse(JSON.stringify(result, null, 2));
      setTestSuccess(res.ok && !result.error);
    } catch (error) {
      console.error('Error testing connection:', error);
      setResponse(JSON.stringify({ error: 'Erro ao testar conexão' }, null, 2));
      setTestSuccess(false);
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div
        className={`rounded-xl border p-6 ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/50'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div
        className={`rounded-xl border p-6 ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/50'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="text-red-500 text-xl">❌</span>
          <h3
            className={`font-semibold ${
              theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}
          >
            Nenhuma conta Mercado Livre conectada
          </h3>
        </div>
        <p
          className={`text-sm ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          Conecte sua conta na seção acima para começar.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border p-6 transition-all ${
        theme === 'dark'
          ? 'bg-slate-800/40 border-slate-700/50'
          : 'bg-white border-slate-200'
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-green-500 text-xl">✅</span>
        <h3
          className={`font-semibold ${
            theme === 'dark' ? 'text-white' : 'text-slate-900'
          }`}
        >
          Conta conectada ao Mercado Livre!
        </h3>
      </div>

      <div
        className={`space-y-2 mb-4 ${
          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
        }`}
      >
        <p className="text-sm">
          <span className="font-semibold">Seller ID:</span> {token.user_id}
        </p>
        <p className="text-sm">
          <span className="font-semibold">Última atualização:</span>{' '}
          {new Date(token.created_at).toLocaleString('pt-BR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>

      <button
        onClick={handleTestConnection}
        disabled={testing}
        className={`w-full px-4 py-2.5 rounded-lg font-semibold transition-all ${
          testing
            ? 'bg-slate-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 shadow-lg shadow-blue-500/30'
        } text-white`}
      >
        {testing ? 'Testando...' : 'Testar conexão com Mercado Livre'}
      </button>

      {testSuccess !== null && (
        <div className="mt-4">
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xl ${
              testSuccess ? 'text-green-500' : 'text-red-500'
            }`}>
              {testSuccess ? '✅' : '❌'}
            </span>
            <p
              className={`font-semibold ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}
            >
              {testSuccess ? 'Conexão funcionando!' : 'Falha ao conectar'}
            </p>
          </div>
        </div>
      )}

      {response && (
        <div className="mt-4">
          <p
            className={`text-xs font-semibold mb-2 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            Resposta da API:
          </p>
          <pre
            className={`text-xs p-4 rounded-lg overflow-x-auto ${
              theme === 'dark'
                ? 'bg-slate-900/50 text-slate-300 border border-slate-700/50'
                : 'bg-slate-100 text-slate-800 border border-slate-200'
            }`}
          >
            {response}
          </pre>
        </div>
      )}
    </div>
  );
};
