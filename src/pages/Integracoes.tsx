import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { MercadoLivreConnectCard } from '../components/MercadoLivreConnectCard';
import { VerificarConexaoMercadoLivre } from '../components/VerificarConexaoMercadoLivre';
import { CheckCircle2, X } from 'lucide-react';

interface Integration {
  id: string;
  platform: 'shopee' | 'mercadolivre' | 'magalu' | 'other';
  status: 'connected' | 'disconnected' | 'error';
  last_sync: string | null;
  created_at: string;
}

interface Platform {
  id: 'shopee' | 'mercadolivre';
  name: string;
  icon: string;
  iconUrl?: string;
  available: boolean;
  count?: string;
}

const platforms: Platform[] = [
  {
    id: 'mercadolivre',
    name: 'Mercado Livre',
    icon: '🏪',
    iconUrl: 'https://i.imgur.com/gHxXhrI.jpeg',
    available: true,
    count: '1 / 1',
  },
  {
    id: 'shopee',
    name: 'Shopee',
    icon: '🛍️',
    iconUrl: 'https://i.imgur.com/3npC0g6.jpeg',
    available: true,
    count: '0 / 1',
  },
];

const unavailablePlatforms = [
  { name: 'Magalu', icon: '👤', iconUrl: 'https://i.imgur.com/DGvg63s.jpeg' },
  { name: 'Americanas', icon: '📦', iconUrl: 'https://i.imgur.com/fLVzK8F.jpeg' },
  { name: 'Via Varejo', icon: '🏬', iconUrl: 'https://i.imgur.com/EIE4A8z.jpeg' },
  { name: 'Amazon', icon: '📦', iconUrl: 'https://i.imgur.com/HUzw6QW.jpeg' },
  { name: 'Bling', icon: '📊', iconUrl: 'https://i.imgur.com/X8f90lv.jpeg' },
  { name: 'Shopify', icon: '🛒', iconUrl: 'https://i.imgur.com/pmdh5sA.png' },
  { name: 'Yampi', icon: '💳', iconUrl: 'https://i.imgur.com/F5f9lBw.png' },
  { name: 'Nuvemshop', icon: '☁️', iconUrl: 'https://i.imgur.com/qcGN5Mz.png' },
  { name: 'Woocommerce', icon: '🛍️', iconUrl: 'https://i.imgur.com/yGx0wGs.png' },
  { name: 'Cartpanda', icon: '🐼', iconUrl: 'https://i.imgur.com/CMpIHR2.png' },
];

export const Integracoes = () => {
  const { theme } = useTheme();
  const location = useLocation();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const { user } = useAuth();

  useEffect(() => {
    loadIntegrations();
  }, []);

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const loadIntegrations = async () => {
    try {
      const { data, error } = await supabase
        .from('integrations')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && !error) {
        setIntegrations(data);
      }
    } catch (error) {
      console.error('Error loading integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (platformId: 'shopee' | 'mercadolivre') => {
    if (!user) return;

    const existing = integrations.find((int) => int.platform === platformId);

    if (existing) {
      const { error } = await supabase
        .from('integrations')
        .delete()
        .eq('id', existing.id);

      if (!error) {
        loadIntegrations();
      }
    } else {
      const { error } = await supabase.from('integrations').insert([
        {
          user_id: user.id,
          platform: platformId,
          status: 'connected',
          last_sync: new Date().toISOString(),
        },
      ]);

      if (!error) {
        loadIntegrations();
      }
    }
  };

  const getIntegrationForPlatform = (platformId: string) => {
    return integrations.find((int) => int.platform === platformId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {successMessage && (
        <div
          className={`rounded-xl border p-4 flex items-center justify-between ${
            theme === 'dark'
              ? 'bg-green-950/30 border-green-900/50'
              : 'bg-green-50 border-green-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <CheckCircle2
              className={`w-5 h-5 ${
                theme === 'dark' ? 'text-green-400' : 'text-green-600'
              }`}
            />
            <p
              className={`font-medium ${
                theme === 'dark' ? 'text-green-300' : 'text-green-800'
              }`}
            >
              {successMessage}
            </p>
          </div>
          <button
            onClick={() => setSuccessMessage('')}
            className={`p-1 rounded-lg transition-colors ${
              theme === 'dark'
                ? 'hover:bg-green-900/50 text-green-400'
                : 'hover:bg-green-200 text-green-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <div>
        <h1 className={`text-3xl font-bold mb-2 tracking-tight ${
          theme === 'dark' ? 'text-white' : 'text-slate-900'
        }`}>Integrações</h1>
      </div>

      <div className={`rounded-xl p-4 ${
        theme === 'dark'
          ? 'bg-blue-950/30 border border-blue-900/50'
          : 'bg-blue-50 border border-blue-200'
      }`}>
        <p className={`text-sm ${
          theme === 'dark' ? 'text-blue-300' : 'text-blue-800'
        }`}>
          Seu plano é o <span className="font-semibold">Plano Start</span>. Você pode conectar nas integrações abaixo:
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {platforms.map((platform) => {
          if (platform.id === 'mercadolivre') {
            return <MercadoLivreConnectCard key={platform.id} />;
          }

          const integration = getIntegrationForPlatform(platform.id);
          const isConnected = integration?.status === 'connected';

          return (
            <div
              key={platform.id}
              className={`rounded-xl border p-6 transition-all hover:shadow-lg ${
                theme === 'dark'
                  ? 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3 mb-4">
                {platform.iconUrl ? (
                  <img
                    src={platform.iconUrl}
                    alt={platform.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                ) : (
                  <div className="text-4xl">{platform.icon}</div>
                )}
                <div className="flex-1">
                  <h3 className={`font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}>
                    {platform.name}
                  </h3>
                  {platform.count && (
                    <p className={`text-xs ${
                      theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      {platform.count}
                    </p>
                  )}
                </div>
              </div>

              {isConnected ? (
                <button
                  onClick={() => handleConnect(platform.id)}
                  className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-lg shadow-red-500/30"
                >
                  Desconectar
                </button>
              ) : (
                <button
                  onClick={() => handleConnect(platform.id)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-lg shadow-blue-500/30"
                >
                  Conectar
                </button>
              )}
            </div>
          );
        })}

        {unavailablePlatforms.map((platform, index) => (
          <div
            key={index}
            className={`rounded-xl border p-6 opacity-50 ${
              theme === 'dark'
                ? 'bg-slate-800/20 border-slate-700/30'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-3 mb-4">
              {platform.iconUrl ? (
                <img
                  src={platform.iconUrl}
                  alt={platform.name}
                  className="w-12 h-12 rounded-lg object-cover grayscale opacity-50"
                />
              ) : (
                <div className="text-4xl grayscale">{platform.icon}</div>
              )}
              <div className="flex-1">
                <h3 className={`font-semibold ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                }`}>
                  {platform.name}
                </h3>
                <p className={`text-xs ${
                  theme === 'dark' ? 'text-slate-500' : 'text-slate-500'
                }`}>
                  Em breve
                </p>
              </div>
            </div>

            <button
              disabled
              className={`w-full px-4 py-2.5 rounded-lg font-semibold cursor-not-allowed ${
                theme === 'dark'
                  ? 'bg-slate-700/30 text-slate-500'
                  : 'bg-slate-200 text-slate-400'
              }`}
            >
              Em breve
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <h2 className={`text-xl font-bold mb-4 tracking-tight ${
          theme === 'dark' ? 'text-white' : 'text-slate-900'
        }`}>Status da Conexão</h2>
        <VerificarConexaoMercadoLivre />
      </div>
    </div>
  );
};
