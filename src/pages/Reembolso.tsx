import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { RefreshCw } from 'lucide-react';

interface Refund {
  id: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  amount: number;
  created_at: string;
  sales: {
    customer_name: string;
    products: {
      name: string;
    };
  };
}

export const Reembolso = () => {
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRefunds();
  }, []);

  const loadRefunds = async () => {
    try {
      const { data, error } = await supabase
        .from('refunds')
        .select(`
          *,
          sales (
            customer_name,
            products (
              name
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (data && !error) {
        setRefunds(data as Refund[]);
      }
    } catch (error) {
      console.error('Error loading refunds:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-500/10 text-yellow-400',
      approved: 'bg-green-500/10 text-green-400',
      rejected: 'bg-red-500/10 text-red-400',
    };
    return colors[status as keyof typeof colors] || colors.pending;
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'Aguardando Análise',
      approved: 'Aprovado',
      rejected: 'Negado',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const stats = {
    total: refunds.length,
    pending: refunds.filter((r) => r.status === 'pending').length,
    approved: refunds.filter((r) => r.status === 'approved').length,
    rejected: refunds.filter((r) => r.status === 'rejected').length,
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
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Reembolsos</h1>
        <p className="text-slate-400">Gerencie solicitações de reembolso</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <RefreshCw className="text-blue-400" size={20} />
            </div>
            <p className="text-slate-400 text-sm">Total</p>
          </div>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-yellow-500/10">
              <RefreshCw className="text-yellow-400" size={20} />
            </div>
            <p className="text-slate-400 text-sm">Pendentes</p>
          </div>
          <p className="text-3xl font-bold text-white">{stats.pending}</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-500/10">
              <RefreshCw className="text-green-400" size={20} />
            </div>
            <p className="text-slate-400 text-sm">Aprovados</p>
          </div>
          <p className="text-3xl font-bold text-white">{stats.approved}</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-red-500/10">
              <RefreshCw className="text-red-400" size={20} />
            </div>
            <p className="text-slate-400 text-sm">Negados</p>
          </div>
          <p className="text-3xl font-bold text-white">{stats.rejected}</p>
        </div>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Cliente</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Produto</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Motivo</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Valor</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Status</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Data</th>
              </tr>
            </thead>
            <tbody>
              {refunds.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">
                    Nenhum reembolso solicitado
                  </td>
                </tr>
              ) : (
                refunds.map((refund) => (
                  <tr key={refund.id} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors">
                    <td className="py-4 px-4 text-white">{refund.sales.customer_name}</td>
                    <td className="py-4 px-4 text-white">{refund.sales.products.name}</td>
                    <td className="py-4 px-4 text-slate-300 max-w-xs truncate">{refund.reason}</td>
                    <td className="py-4 px-4 text-white font-semibold">R$ {refund.amount.toFixed(2)}</td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(refund.status)}`}>
                        {getStatusLabel(refund.status)}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-400">
                      {new Date(refund.created_at).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {refunds.length === 0 && (
        <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-6 text-center">
          <RefreshCw className="mx-auto mb-4 text-blue-400" size={48} />
          <h3 className="text-lg font-semibold text-white mb-2">Nenhum reembolso pendente</h3>
          <p className="text-slate-400">
            Quando houver solicitações de reembolso, elas aparecerão aqui para análise.
          </p>
        </div>
      )}
    </div>
  );
};
