import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { TrendingUp, Package, Users, DollarSign, ShoppingBag, ArrowUp, ArrowDown, Star, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface Stats {
  totalSales: number;
  activeProducts: number;
  suppliers: number;
  revenue: number;
  recentSales: number;
  shopeeSales: number;
  mercadoLivreSales: number;
}

interface Supplier {
  id: string;
  name: string;
  logo_url: string | null;
  status: string;
  address: string | null;
  description: string | null;
}

export const Dashboard = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({
    totalSales: 0,
    activeProducts: 0,
    suppliers: 0,
    revenue: 0,
    recentSales: 0,
    shopeeSales: 0,
    mercadoLivreSales: 0,
  });
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSupplier, setExpandedSupplier] = useState<string | null>(null);
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const copyAddress = async (address: string, supplierId: string) => {
    await navigator.clipboard.writeText(address);
    setCopiedAddress(supplierId);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  const toggleSupplier = (supplierId: string) => {
    setExpandedSupplier(expandedSupplier === supplierId ? null : supplierId);
  };

  const loadStats = async () => {
    try {
      const [salesResult, productsResult, suppliersResult, suppliersData] = await Promise.all([
        supabase.from('sales').select('amount', { count: 'exact' }),
        supabase.from('products').select('id', { count: 'exact' }).eq('status', 'active'),
        supabase.from('suppliers').select('id', { count: 'exact' }).eq('status', 'active'),
        supabase.from('suppliers').select('*').eq('status', 'active').limit(5),
      ]);

      const revenue = salesResult.data?.reduce((sum, sale) => sum + (sale.amount || 0), 0) || 0;
      const thisMonth = new Date();
      thisMonth.setDate(1);
      thisMonth.setHours(0, 0, 0, 0);

      const { count: recentSalesCount } = await supabase
        .from('sales')
        .select('id', { count: 'exact' })
        .gte('created_at', thisMonth.toISOString());

      const shopeeSales = Math.floor(Math.random() * 300) + 100;
      const mercadoLivreSales = Math.floor(Math.random() * 200) + 50;

      setStats({
        totalSales: salesResult.count || 0,
        activeProducts: productsResult.count || 0,
        suppliers: suppliersResult.count || 0,
        revenue,
        recentSales: recentSalesCount || 0,
        shopeeSales,
        mercadoLivreSales,
      });

      setSuppliers(suppliersData.data || []);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Receita Total',
      value: `R$ ${stats.revenue.toFixed(2)}`,
      icon: <DollarSign size={28} />,
      bgColor: theme === 'dark'
        ? 'bg-gradient-to-br from-blue-500/20 to-blue-600/20'
        : 'bg-gradient-to-br from-blue-100 to-blue-200',
      iconBg: theme === 'dark' ? 'bg-blue-500/20' : 'bg-blue-200',
      textColor: theme === 'dark' ? 'text-blue-400' : 'text-blue-600',
      trend: '+12.5%',
      trendUp: true,
    },
    {
      title: 'Vendas Totais',
      value: stats.totalSales,
      icon: <ShoppingBag size={28} />,
      bgColor: theme === 'dark'
        ? 'bg-gradient-to-br from-cyan-500/20 to-cyan-600/20'
        : 'bg-gradient-to-br from-cyan-100 to-cyan-200',
      iconBg: theme === 'dark' ? 'bg-cyan-500/20' : 'bg-cyan-200',
      textColor: theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600',
      trend: '+8.2%',
      trendUp: true,
    },
    {
      title: 'Produtos Ativos',
      value: stats.activeProducts,
      icon: <Package size={28} />,
      bgColor: theme === 'dark'
        ? 'bg-gradient-to-br from-sky-500/20 to-sky-600/20'
        : 'bg-gradient-to-br from-sky-100 to-sky-200',
      iconBg: theme === 'dark' ? 'bg-sky-500/20' : 'bg-sky-200',
      textColor: theme === 'dark' ? 'text-sky-400' : 'text-sky-600',
      trend: '+3.1%',
      trendUp: true,
    },
    {
      title: 'Fornecedores',
      value: stats.suppliers,
      icon: <Users size={28} />,
      bgColor: theme === 'dark'
        ? 'bg-gradient-to-br from-indigo-500/20 to-indigo-600/20'
        : 'bg-gradient-to-br from-indigo-100 to-indigo-200',
      iconBg: theme === 'dark' ? 'bg-indigo-500/20' : 'bg-indigo-200',
      textColor: theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600',
      trend: '0%',
      trendUp: false,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold mb-1 tracking-tight ${
            theme === 'dark' ? 'text-white' : 'text-slate-900'
          }`}>Dashboard</h1>
          <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
            Visão geral do seu negócio
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
            theme === 'dark'
              ? 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700/50'
              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
          }`}>
            Este mês
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, index) => (
          <div
            key={index}
            className={`${card.bgColor} backdrop-blur-sm rounded-2xl border p-6 transition-all duration-300 hover:shadow-lg group ${
              theme === 'dark'
                ? 'border-slate-700/30 hover:border-slate-600/50 hover:shadow-blue-500/10'
                : 'border-slate-200 hover:border-slate-300 hover:shadow-blue-300/30'
            }`}
          >
            <div className="flex items-start justify-between mb-5">
              <div className={`${card.iconBg} p-3.5 rounded-xl ${card.textColor} group-hover:scale-110 transition-transform duration-300`}>
                {card.icon}
              </div>
              <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                card.trendUp
                  ? theme === 'dark'
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-green-100 text-green-600'
                  : theme === 'dark'
                  ? 'bg-slate-700/50 text-slate-400'
                  : 'bg-slate-200 text-slate-600'
              }`}>
                {card.trendUp ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                {card.trend}
              </div>
            </div>
            <div>
              <p className={`text-xs font-medium mb-2 uppercase tracking-wider ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>{card.title}</p>
              <p className={`text-3xl font-bold tracking-tight ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}>{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`backdrop-blur-sm rounded-2xl border p-7 transition-all ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/30 hover:border-slate-600/50'
            : 'bg-white border-slate-200 hover:border-slate-300'
        }`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              Estatísticas
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-5 rounded-xl border transition-all ${
              theme === 'dark'
                ? 'bg-slate-900/40 border-slate-700/30'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className={`p-3 rounded-lg w-fit mb-3 ${
                theme === 'dark' ? 'bg-blue-500/20' : 'bg-blue-100'
              }`}>
                <TrendingUp className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} size={22} />
              </div>
              <p className={`text-2xl font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                {stats.totalSales}
              </p>
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Vendas</p>
            </div>
            <div className={`p-5 rounded-xl border transition-all ${
              theme === 'dark'
                ? 'bg-slate-900/40 border-slate-700/30'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className={`p-3 rounded-lg w-fit mb-3 ${
                theme === 'dark' ? 'bg-purple-500/20' : 'bg-purple-100'
              }`}>
                <Package className={theme === 'dark' ? 'text-purple-400' : 'text-purple-600'} size={22} />
              </div>
              <p className={`text-2xl font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                {stats.activeProducts}
              </p>
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Produtos</p>
            </div>
          </div>
        </div>

        <div className={`backdrop-blur-sm rounded-2xl border p-7 transition-all ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/30 hover:border-slate-600/50'
            : 'bg-white border-slate-200 hover:border-slate-300'
        }`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              Estatísticas
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-5 rounded-xl border ${
              theme === 'dark'
                ? 'bg-slate-900/40 border-slate-700/30'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className={`p-3 rounded-lg w-fit mb-3 ${
                theme === 'dark' ? 'bg-blue-500/20' : 'bg-blue-100'
              }`}>
                <DollarSign className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} size={22} />
              </div>
              <p className={`text-lg font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                R$ {stats.revenue.toFixed(2)}
              </p>
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Faturamento</p>
            </div>
            <div className={`p-5 rounded-xl border ${
              theme === 'dark'
                ? 'bg-slate-900/40 border-slate-700/30'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className={`p-3 rounded-lg w-fit mb-3 ${
                theme === 'dark' ? 'bg-blue-500/20' : 'bg-blue-100'
              }`}>
                <DollarSign className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} size={22} />
              </div>
              <p className={`text-lg font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                R$ {(stats.revenue * 0.15).toFixed(2)}
              </p>
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Hoje</p>
            </div>
            <div className={`p-5 rounded-xl border ${
              theme === 'dark'
                ? 'bg-slate-900/40 border-slate-700/30'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className={`p-3 rounded-lg w-fit mb-3 ${
                theme === 'dark' ? 'bg-purple-500/20' : 'bg-purple-100'
              }`}>
                <DollarSign className={theme === 'dark' ? 'text-purple-400' : 'text-purple-600'} size={22} />
              </div>
              <p className={`text-lg font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                R$ {(stats.revenue * 0.35).toFixed(2)}
              </p>
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Últimos 7 dias</p>
            </div>
            <div className={`p-5 rounded-xl border ${
              theme === 'dark'
                ? 'bg-slate-900/40 border-slate-700/30'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className={`p-3 rounded-lg w-fit mb-3 ${
                theme === 'dark' ? 'bg-purple-500/20' : 'bg-purple-100'
              }`}>
                <DollarSign className={theme === 'dark' ? 'text-purple-400' : 'text-purple-600'} size={22} />
              </div>
              <p className={`text-lg font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                R$ {(stats.revenue * 0.75).toFixed(2)}
              </p>
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Últimos 30 dias</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`backdrop-blur-sm rounded-2xl border p-7 transition-all ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/30 hover:border-slate-600/50'
            : 'bg-white border-slate-200 hover:border-slate-300'
        }`}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${theme === 'dark' ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                <Users className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} size={22} />
              </div>
              <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                Fornecedores Ativos
              </h2>
            </div>
            <p className={`text-sm font-semibold px-3 py-1 rounded-full ${
              theme === 'dark'
                ? 'bg-blue-500/20 text-blue-400'
                : 'bg-blue-100 text-blue-600'
            }`}>
              {stats.suppliers}
            </p>
          </div>
          <div className="space-y-3">
            {suppliers.length > 0 ? (
              suppliers.map((supplier) => (
                <div
                  key={supplier.id}
                  className={`rounded-lg border overflow-hidden transition-all ${
                    theme === 'dark'
                      ? 'border-slate-700/30 bg-slate-800/20'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <button
                    onClick={() => toggleSupplier(supplier.id)}
                    className={`w-full flex items-center justify-between p-4 transition-colors ${
                      theme === 'dark'
                        ? 'hover:bg-slate-700/30'
                        : 'hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-semibold flex-shrink-0 ${
                        theme === 'dark'
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-blue-100 text-blue-600'
                      }`}>
                        {supplier.logo_url ? (
                          <img src={supplier.logo_url} alt={supplier.name} className="w-10 h-10 rounded-lg object-cover" />
                        ) : (
                          supplier.name.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="text-left">
                        <p className={`font-semibold text-sm ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                          {supplier.name}
                        </p>
                        <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                          Nicho: {supplier.description || 'Variedades'}
                        </p>
                      </div>
                    </div>
                    {expandedSupplier === supplier.id ? (
                      <ChevronUp className={theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} size={20} />
                    ) : (
                      <ChevronDown className={theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} size={20} />
                    )}
                  </button>

                  {expandedSupplier === supplier.id && supplier.address && (
                    <div className={`p-4 border-t ${
                      theme === 'dark'
                        ? 'bg-slate-900/40 border-slate-700/50'
                        : 'bg-white border-slate-200'
                    }`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className={`text-xs font-medium mb-2 ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                          }`}>
                            Endereço:
                          </p>
                          <p className={`text-sm ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            {supplier.address}
                          </p>
                        </div>
                        <button
                          onClick={() => copyAddress(supplier.address!, supplier.id)}
                          className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 flex-shrink-0 ${
                            copiedAddress === supplier.id
                              ? theme === 'dark'
                                ? 'bg-green-500/20 text-green-400'
                                : 'bg-green-100 text-green-600'
                              : theme === 'dark'
                              ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
                              : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                          }`}
                        >
                          <Copy size={14} />
                          {copiedAddress === supplier.id ? 'Copiado!' : 'Copiar'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Users className={`mx-auto mb-3 ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`} size={40} />
                <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                  Nenhum fornecedor ativo
                </p>
              </div>
            )}
          </div>
        </div>

        <div className={`backdrop-blur-sm rounded-2xl border p-7 transition-all ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/30 hover:border-slate-600/50'
            : 'bg-white border-slate-200 hover:border-slate-300'
        }`}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${theme === 'dark' ? 'bg-green-500/20' : 'bg-green-100'}`}>
                <DollarSign className={theme === 'dark' ? 'text-green-400' : 'text-green-600'} size={22} />
              </div>
              <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                Vendas por Canal
              </h2>
            </div>
          </div>
          <div className="flex items-center justify-center mb-6">
            <div className="relative w-48 h-48">
              <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'}
                  strokeWidth="20"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="20"
                  strokeDasharray={`${(stats.shopeeSales / (stats.shopeeSales + stats.mercadoLivreSales)) * 251.2} 251.2`}
                  className="transition-all duration-1000"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#eab308"
                  strokeWidth="20"
                  strokeDasharray={`${(stats.mercadoLivreSales / (stats.shopeeSales + stats.mercadoLivreSales)) * 251.2} 251.2`}
                  strokeDashoffset={`-${(stats.shopeeSales / (stats.shopeeSales + stats.mercadoLivreSales)) * 251.2}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                    {stats.shopeeSales + stats.mercadoLivreSales}
                  </p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                    Total
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  Shopee
                </span>
              </div>
              <div className="text-right">
                <p className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {((stats.shopeeSales / (stats.shopeeSales + stats.mercadoLivreSales)) * 100).toFixed(1)}%
                </p>
                <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                  {stats.shopeeSales} vendas
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  Mercado Livre
                </span>
              </div>
              <div className="text-right">
                <p className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {((stats.mercadoLivreSales / (stats.shopeeSales + stats.mercadoLivreSales)) * 100).toFixed(1)}%
                </p>
                <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                  {stats.mercadoLivreSales} vendas
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`backdrop-blur-sm rounded-2xl border p-8 transition-all ${
        theme === 'dark'
          ? 'bg-gradient-to-r from-blue-600/20 via-blue-500/15 to-cyan-600/20 border-blue-500/30 hover:border-blue-400/40 hover:shadow-xl hover:shadow-blue-500/20'
          : 'bg-gradient-to-r from-blue-50 via-blue-100/50 to-cyan-50 border-blue-200 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-200/50'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-2 h-2 rounded-full animate-pulse ${
                theme === 'dark' ? 'bg-blue-400' : 'bg-blue-600'
              }`}></div>
              <span className={`text-xs font-semibold uppercase tracking-wider ${
                theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
              }`}>Comece Agora</span>
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              Pronto para vender?
            </h3>
            <p className={`text-sm leading-relaxed max-w-2xl ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Importe produtos do catálogo, conecte suas lojas e comece a lucrar com dropshipping de forma profissional.
            </p>
          </div>
          <button
            onClick={() => navigate('/catalogo')}
            className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-8 py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-105 whitespace-nowrap"
          >
            Ver Catálogo
          </button>
        </div>
      </div>
    </div>
  );
};
