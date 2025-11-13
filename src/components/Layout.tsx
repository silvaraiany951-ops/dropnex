import { ReactNode, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  Package,
  ShoppingCart,
  RefreshCw,
  Link2,
  PlayCircle,
  User,
  LogOut,
  Menu,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface LayoutProps {
  children: ReactNode;
}

interface NavItem {
  name: string;
  path: string;
  icon: ReactNode;
}

const navItems: NavItem[] = [
  { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
  { name: 'Chamados', path: '/chamados', icon: <MessageSquare size={20} /> },
  { name: 'Minhas Faturas', path: '/faturas', icon: <FileText size={20} /> },
  { name: 'Catálogo', path: '/catalogo', icon: <Package size={20} /> },
  { name: 'Vendas', path: '/vendas', icon: <ShoppingCart size={20} /> },
  { name: 'Reembolso', path: '/reembolso', icon: <RefreshCw size={20} /> },
  { name: 'Integrações', path: '/integracoes', icon: <Link2 size={20} /> },
  { name: 'Vídeos', path: '/videos', icon: <PlayCircle size={20} /> },
];

export const Layout = ({ children }: LayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const loadUserName = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();
      if (data?.full_name) {
        setUserName(data.full_name);
      }
    };
    loadUserName();
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark'
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
        : 'bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50'
    }`}>
      <aside
        className={`fixed inset-y-0 left-0 z-50 backdrop-blur-sm border-r transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } ${
          theme === 'dark'
            ? 'bg-slate-900/95 border-slate-700/50'
            : 'bg-white/95 border-slate-200'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className={`p-6 border-b ${theme === 'dark' ? 'border-slate-700/50' : 'border-slate-200'}`}>
            {!sidebarCollapsed ? (
              <>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
                  DropNex.io
                </h1>
                <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Seu hub de dropshipping</p>
              </>
            ) : (
              <div className="flex justify-center">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                  D
                </div>
              </div>
            )}
          </div>

          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                }}
                className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg transition-all ${
                  isActive(item.path)
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30'
                    : theme === 'dark'
                    ? 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
                title={sidebarCollapsed ? item.name : undefined}
              >
                {item.icon}
                {!sidebarCollapsed && <span className="font-medium">{item.name}</span>}
              </button>
            ))}
          </nav>

          <div className={`p-4 border-t ${theme === 'dark' ? 'border-slate-700/50' : 'border-slate-200'}`}>
            <button
              onClick={toggleTheme}
              className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg transition-all mb-2 ${
                theme === 'dark'
                  ? 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
              title={sidebarCollapsed ? (theme === 'dark' ? 'Modo Claro' : 'Modo Escuro') : undefined}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              {!sidebarCollapsed && <span className="font-medium">{theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>}
            </button>
            <button
              onClick={() => navigate('/perfil')}
              className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg transition-all mb-2 ${
                theme === 'dark'
                  ? 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
              title={sidebarCollapsed ? 'Perfil' : undefined}
            >
              <User size={20} />
              {!sidebarCollapsed && (
                <div className="flex-1 text-left">
                  <p className="font-medium text-sm">{userName || 'Usuário'}</p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>Plano Start</p>
                </div>
              )}
            </button>
            <button
              onClick={handleSignOut}
              className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-all`}
              title={sidebarCollapsed ? 'Sair' : undefined}
            >
              <LogOut size={20} />
              {!sidebarCollapsed && <span className="font-medium">Sair</span>}
            </button>
          </div>
        </div>
      </aside>

      <div className={`transition-all duration-300 ${sidebarCollapsed ? 'pl-20' : 'pl-64'}`}>
        <header className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-300 ${
          theme === 'dark'
            ? 'bg-slate-900/80 border-slate-700/50'
            : 'bg-white/80 border-slate-200'
        }`}>
          <div className="flex items-center justify-between px-4 py-4">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark'
                  ? 'text-slate-300 hover:bg-slate-800/50'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Menu size={24} />
            </button>
            <div className="flex-1 lg:block hidden" />
            <div className="flex items-center gap-4">
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    theme === 'dark' ? 'hover:bg-slate-800/50' : 'hover:bg-slate-100'
                  }`}
                >
                  <div className="text-right hidden sm:block">
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                      {userName || 'Usuário'}
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                      Plano Start
                    </p>
                  </div>
                  <div className="relative">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      theme === 'dark'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-blue-100 text-blue-600'
                    }`}>
                      <User size={20} />
                    </div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                  </div>
                </button>

                {profileDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setProfileDropdownOpen(false)}
                    ></div>
                    <div className={`absolute right-0 mt-2 w-64 rounded-xl shadow-lg z-20 border overflow-hidden ${
                      theme === 'dark'
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-white border-slate-200'
                    }`}>
                      <div className={`p-4 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                        <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                          {user?.email}
                        </p>
                        <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                          Plano Start
                        </p>
                      </div>
                      <div className="p-2">
                        <button
                          onClick={() => {
                            navigate('/perfil');
                            setProfileDropdownOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                            theme === 'dark'
                              ? 'hover:bg-slate-700 text-slate-300'
                              : 'hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <User size={18} />
                          <span>Meu Perfil</span>
                        </button>
                        <button
                          onClick={() => {
                            handleSignOut();
                            setProfileDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-red-400 hover:bg-red-950/30"
                        >
                          <LogOut size={18} />
                          <span>Sair</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">{children}</main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
