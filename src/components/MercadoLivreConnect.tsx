import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface MercadoLivreToken {
  id: string;
  user_id: string;
  seller_id: string;
  expires_at: string;
  updated_at: string;
}

export const MercadoLivreConnect = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [token, setToken] = useState<MercadoLivreToken | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      loadToken();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadToken = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('mercadolivre_tokens')
        .select('id, user_id, seller_id, expires_at, updated_at')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!error && data) {
        setToken(data);
      }
    } catch (error) {
      console.error('Error loading token:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = () => {
  console.log('Clicou em conectar');

  const clientId = '1342791342323203';

  const redirectUri = encodeURIComponent(
    'https://jctglncanlminsravntm.supabase.co/functions/v1/auth-mercadolivre'
  );

  const authUrl =
    `https://auth.mercadolivre.com.br/authorization?` +
    `response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}`;

  console.log('Redirecionando para:', authUrl);
  window.location.href = authUrl;
};

  const handleRefresh = async () => {
    if (!user) return;

    setRefreshing(true);
    try {
      const response = await fetch(
        'https://jctglncanlminsravntm.supabase.co/functions/v1/refresh-mercadolivre',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          },
          body: JSON.stringify({ user_id: user.id }),
        }
      );

      if (response.ok) {
        await loadToken();
        alert('Token renovado com sucesso!');
      } else {
        alert('Erro ao renovar token. Tente novamente.');
      }
    } catch (error) {
      console.error('Error refreshing token:', error);
      alert('Erro ao renovar token. Tente novamente.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleDisconnect = async () => {
    if (!user || !token) return;

    const confirmDisconnect = window.confirm(
      'Tem certeza que deseja desconectar sua conta do Mercado Livre?'
    );

    if (!confirmDisconnect) return;

    try {
      const { error } = await supabase
        .from('mercadolivre_tokens')
        .delete()
        .eq('id', token.id);

      if (!error) {
        setToken(null);
        alert('Conta desconectada com sucesso!');
      } else {
        alert('Erro ao desconectar. Tente novamente.');
      }
    } catch (error) {
      console.error('Error disconnecting:', error);
      alert('Erro ao desconectar. Tente novamente.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-6">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!token) {
    return (
      <div
        className={`rounded-xl border p-6 transition-all hover:shadow-lg ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50'
            : 'bg-white border-slate-200 hover:border-slate-300'
        }`}
      >
        <div className="flex items-center gap-3 mb-4">
          <img
            src="https://i.imgur.com/gHxXhrI.jpeg"
            alt="Mercado Livre"
            className="w-12 h-12 rounded-lg object-cover"
          />
          <div className="flex-1">
            <h3
              className={`font-semibold ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}
            >
              Mercado Livre
            </h3>
            <p
              className={`text-xs ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              1 / 1
            </p>
          </div>
        </div>

        <p
          className={`text-sm mb-4 ${
            theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          Conecte sua loja Mercado Livre para publicar produtos e sincronizar
          pedidos.
        </p>

        <button
          onClick={handleConnect}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-lg shadow-blue-500/30"
        >
          Conectar
        </button>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border p-6 transition-all hover:shadow-lg ${
        theme === 'dark'
          ? 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50'
          : 'bg-white border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="flex items-center gap-3 mb-4">
        <img
          src="https://i.imgur.com/gHxXhrI.jpeg"
          alt="Mercado Livre"
          className="w-12 h-12 rounded-lg object-cover"
        />
        <div className="flex-1">
          <h3
            className={`font-semibold ${
              theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}
          >
            Mercado Livre
          </h3>
          <p
            className={`text-xs ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            1 / 1
          </p>
        </div>
      </div>

      <div
        className={`mb-4 p-3 rounded-lg ${
          theme === 'dark' ? 'bg-green-900/20' : 'bg-green-50'
        }`}
      >
        <p
          className={`text-sm font-medium mb-2 ${
            theme === 'dark' ? 'text-green-300' : 'text-green-800'
          }`}
        >
          Conta conectada ✅
        </p>
        <div
          className={`text-xs space-y-1 ${
            theme === 'dark' ? 'text-green-400' : 'text-green-700'
          }`}
        >
          <p>
            <span className="font-semibold">ID do vendedor:</span> {token.seller_id}
          </p>
          <p>
            <span className="font-semibold">Última atualização:</span>{' '}
            {new Date(token.updated_at).toLocaleDateString('pt-BR')}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className={`w-full px-4 py-2.5 rounded-lg font-semibold transition-all ${
            refreshing
              ? 'bg-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-lg shadow-green-500/30'
          } text-white`}
        >
          {refreshing ? 'Renovando...' : 'Renovar token agora'}
        </button>

        <button
          onClick={handleDisconnect}
          className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-lg shadow-red-500/30"
        >
          Desconectar
        </button>
      </div>
    </div>
  );
};
