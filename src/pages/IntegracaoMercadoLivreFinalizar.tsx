import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useTheme } from '../contexts/ThemeContext';
import { CheckCircle2 } from 'lucide-react';

export const IntegracaoMercadoLivreFinalizar = () => {
  const { theme } = useTheme();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const userId = searchParams.get('user_id');

  const [integrationName, setIntegrationName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const suggestions = ['wirly1', 'lojaML', 'integração01', 'mlstore', 'dropML'];

  useEffect(() => {
    if (!userId) {
      setError('Usuário não encontrado.');
    }
  }, [userId]);

  const handleFinalize = async () => {
    if (!integrationName.trim()) {
      alert('Por favor, digite um nome para a integração.');
      return;
    }

    if (!userId) {
      alert('Erro: Usuário não encontrado.');
      return;
    }

    setLoading(true);

    try {
      const { error: updateError } = await supabase
        .from('mercadolivre_tokens')
        .update({
          integration_name: integrationName.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId);

      if (updateError) {
        console.error('Error updating integration:', updateError);
        alert('Erro ao finalizar integração. Tente novamente.');
        setLoading(false);
        return;
      }

      navigate('/integracoes', {
        state: { message: 'Mercado Livre vinculado com sucesso!' },
      });
    } catch (err) {
      console.error('Error finalizing integration:', err);
      alert('Erro ao finalizar integração. Tente novamente.');
      setLoading(false);
    }
  };

  if (error) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div
          className={`rounded-xl border p-8 text-center ${
            theme === 'dark'
              ? 'bg-slate-800/40 border-slate-700/50'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-red-600 dark:text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
          </div>
          <h1
            className={`text-2xl font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}
          >
            Erro: Usuário não encontrado
          </h1>
          <p
            className={`text-base mb-6 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            Não foi possível identificar o usuário para finalizar a integração.
          </p>
          <button
            onClick={() => navigate('/integracoes')}
            className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg shadow-blue-500/30"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div
        className={`rounded-xl border p-8 text-center relative overflow-hidden ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/50'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 text-4xl animate-bounce">
            🎉
          </div>
          <div
            className="absolute top-20 right-16 text-3xl animate-bounce"
            style={{ animationDelay: '0.2s' }}
          >
            ✨
          </div>
          <div
            className="absolute top-32 left-24 text-2xl animate-bounce"
            style={{ animationDelay: '0.4s' }}
          >
            🎊
          </div>
          <div
            className="absolute top-16 right-32 text-3xl animate-bounce"
            style={{ animationDelay: '0.6s' }}
          >
            🎉
          </div>
          <div
            className="absolute bottom-20 left-16 text-2xl animate-bounce"
            style={{ animationDelay: '0.3s' }}
          >
            ✨
          </div>
          <div
            className="absolute bottom-24 right-20 text-3xl animate-bounce"
            style={{ animationDelay: '0.5s' }}
          >
            🎊
          </div>
        </div>

        <div className="relative z-10">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>
          </div>

          <h1
            className={`text-4xl font-bold mb-3 ${
              theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}
          >
            Sucesso!!!
          </h1>
          <p
            className={`text-lg mb-8 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            Integração realizada com sucesso!!!
          </p>

          <div className="max-w-md mx-auto">
            <label
              className={`block text-left text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
              }`}
            >
              Nome da Integração
            </label>
            <input
              type="text"
              value={integrationName}
              onChange={(e) => setIntegrationName(e.target.value)}
              placeholder="Nome da integração"
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                theme === 'dark'
                  ? 'bg-slate-700/50 border-slate-600 text-white placeholder-slate-400'
                  : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
              }`}
              required
            />

            <div className="mt-3 flex flex-wrap gap-2 justify-start">
              <span
                className={`text-xs ${
                  theme === 'dark' ? 'text-slate-500' : 'text-slate-500'
                }`}
              >
                Sugestões:
              </span>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setIntegrationName(suggestion)}
                  className={`text-xs px-3 py-1 rounded-full transition-all ${
                    theme === 'dark'
                      ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleFinalize}
            disabled={loading}
            className={`mt-8 px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
              loading
                ? 'bg-slate-400 text-slate-200 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white hover:scale-105 shadow-blue-500/30'
            }`}
          >
            {loading ? 'Finalizando...' : 'Finalizar o cadastro'}
          </button>
        </div>
      </div>
    </div>
  );
};
