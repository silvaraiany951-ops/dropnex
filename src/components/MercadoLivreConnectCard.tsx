import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

export const MercadoLivreConnectCard = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [token, setToken] = useState<MercadoLivreToken | null>(null);
  const [loading, setLoading] = useState(true);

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

  const handleConnect = () => {
    navigate('/integracoes/mercado-livre');
  };

  const handleRefresh = async () => {
    try {
      const response = await fetch('https://jctglncanlminsravntm.supabase.co/functions/v1/refresh-mercadolivre', {
        method: 'POST',
      });

      if (response.ok) {
        alert('Token atualizado com sucesso!');
        await loadToken();
      } else {
        alert('Erro ao atualizar token.');
      }
    } catch (error) {
      console.error('Error refreshing token:', error);
      alert('Erro ao atualizar token.');
    }
  };

  const handleDisconnect = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        alert('Usuário não autenticado.');
        return;
      }

      const { error } = await supabase
        .from('mercadolivre_tokens')
        .delete()
        .eq('user_id', user.id);

      if (!error) {
        setToken(null);
        alert('Conta desconectada com sucesso.');
      } else {
        alert('Erro ao desconectar conta.');
      }
    } catch (error) {
      console.error('Error disconnecting:', error);
      alert('Erro ao desconectar conta.');
    }
  };

  if (loading) {
    return (
      <div
        className={`rounded-xl border p-6 transition-all duration-300 ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/50'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border p-6 transition-all duration-300 hover:shadow-lg ${
        token
          ? theme === 'dark'
            ? 'bg-green-950/20 border-green-900/50'
            : 'bg-green-50/50 border-green-200'
          : theme === 'dark'
          ? 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50'
          : 'bg-white border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 bg-yellow-400 rounded-lg flex items-center justify-center text-2xl font-bold text-slate-900">
          ML
        </div>
        <div className="flex-1">
          <h3
            className={`font-semibold ${
              theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}
          >
            Mercado Livre
          </h3>
          <p
            className={`text-xs mt-1 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {token
              ? '✅ Conta Mercado Livre conectada'
              : 'Conecte sua loja para publicar produtos'}
          </p>
        </div>
      </div>

      {!token ? (
        <>
          <p
            className={`text-sm mb-4 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            Conecte sua loja Mercado Livre para publicar produtos e sincronizar pedidos.
          </p>
          <button
            onClick={handleConnect}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-lg shadow-blue-500/30"
          >
            Conectar
          </button>
        </>
      ) : (
        <>
          <div
            className={`text-xs mb-4 space-y-1 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            <p>
              <span className="font-semibold">Seller ID:</span> {token.user_id}
            </p>
            <p>
              <span className="font-semibold">Atualizado em:</span>{' '}
              {new Date(token.created_at).toLocaleString('pt-BR', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleRefresh}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-lg shadow-green-500/30"
            >
              Renovar Token
            </button>
            <button
              onClick={handleDisconnect}
              className="flex-1 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-lg shadow-red-500/30"
            >
              Desconectar
            </button>
          </div>
        </>
      )}
    </div>
  );
};
