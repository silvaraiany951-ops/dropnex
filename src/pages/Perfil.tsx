import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { User, Lock, Camera } from 'lucide-react';

export const Perfil = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({
    full_name: '',
    phone: '',
    birth_date: '',
    street: '',
    neighborhood: '',
    city: '',
    state: '',
    number: '',
    cep: '',
    complement: '',
    avatar_url: '',
  });
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      setProfile({
        full_name: data.full_name || '',
        phone: data.phone || '',
        birth_date: data.birth_date || '',
        street: data.street || '',
        neighborhood: data.neighborhood || '',
        city: data.city || '',
        state: data.state || '',
        number: data.number || '',
        cep: data.cep || '',
        complement: data.complement || '',
        avatar_url: data.avatar_url || '',
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    const { error } = await supabase
      .from('profiles')
      .update(profile)
      .eq('id', user.id);

    if (error) {
      alert('Erro ao salvar perfil: ' + error.message);
    } else {
      alert('Perfil atualizado com sucesso!');
    }
    setLoading(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwords.new !== passwords.confirm) {
      alert('As senhas não coincidem');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({
      password: passwords.new,
    });

    if (error) {
      alert('Erro ao alterar senha: ' + error.message);
    } else {
      alert('Senha alterada com sucesso!');
      setPasswords({ current: '', new: '', confirm: '' });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className={`text-3xl font-bold mb-1 tracking-tight ${
          theme === 'dark' ? 'text-white' : 'text-slate-900'
        }`}>Meu Perfil</h1>
        <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
          Gerencie suas informações pessoais
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`backdrop-blur-sm rounded-2xl border p-6 transition-all ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/30'
            : 'bg-white border-slate-200'
        }`}>
          <h2 className={`text-lg font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            SOBRE
          </h2>

          <div className="flex flex-col items-center mb-6">
            <div className="relative">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold ${
                theme === 'dark'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-blue-100 text-blue-600'
              }`}>
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-24 h-24 rounded-full object-cover" />
                ) : (
                  <User size={40} />
                )}
              </div>
              <button className="absolute bottom-0 right-0 p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 transition-colors">
                <Camera size={16} />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <User size={20} className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'} />
              <div>
                <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>Nome:</p>
                <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {profile.full_name || 'Não informado'}
                </p>
              </div>
            </div>

            <div className={`border-t ${theme === 'dark' ? 'border-slate-700/50' : 'border-slate-200'}`}></div>

            <div className="flex items-center gap-3">
              <Lock size={20} className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'} />
              <div>
                <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>Senha:</p>
                <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  ••••••••
                </p>
              </div>
            </div>

            <div className={`border-t ${theme === 'dark' ? 'border-slate-700/50' : 'border-slate-200'}`}></div>

            <div>
              <p className={`text-xs mb-1 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>CONTATOS</p>
              <div className="space-y-2">
                <div>
                  <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>Celular:</p>
                  <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                    {profile.phone || 'Não informado'}
                  </p>
                </div>
                <div>
                  <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>Email:</p>
                  <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={`lg:col-span-2 backdrop-blur-sm rounded-2xl border p-6 transition-all ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/30'
            : 'bg-white border-slate-200'
        }`}>
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Nome
                </label>
                <input
                  type="text"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Celular
                </label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Data Nascimento
                </label>
                <input
                  type="date"
                  value={profile.birth_date}
                  onChange={(e) => setProfile({ ...profile, birth_date: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Rua
                </label>
                <input
                  type="text"
                  value={profile.street}
                  onChange={(e) => setProfile({ ...profile, street: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Bairro
                </label>
                <input
                  type="text"
                  value={profile.neighborhood}
                  onChange={(e) => setProfile({ ...profile, neighborhood: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Estado
                </label>
                <input
                  type="text"
                  value={profile.state}
                  onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Número
                </label>
                <input
                  type="text"
                  value={profile.number}
                  onChange={(e) => setProfile({ ...profile, number: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  CEP
                </label>
                <input
                  type="text"
                  value={profile.cep}
                  onChange={(e) => setProfile({ ...profile, cep: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div className="md:col-span-2">
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Complemento
                </label>
                <input
                  type="text"
                  value={profile.complement}
                  onChange={(e) => setProfile({ ...profile, complement: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </form>

          <div className={`mt-8 pt-8 border-t ${theme === 'dark' ? 'border-slate-700/50' : 'border-slate-200'}`}>
            <h3 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              Alterar Senha
            </h3>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Nova Senha
                </label>
                <input
                  type="password"
                  value={passwords.new}
                  onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Confirmar Nova Senha
                </label>
                <input
                  type="password"
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/50 border-slate-700 text-white focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 disabled:opacity-50"
              >
                {loading ? 'Alterando...' : 'Alterar Senha'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
