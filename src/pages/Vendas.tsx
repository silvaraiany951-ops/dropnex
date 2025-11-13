import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ShoppingCart, DollarSign, X, Copy } from 'lucide-react';

interface Sale {
  id: string;
  customer_name: string;
  customer_email: string | null;
  amount: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  supplier_paid: boolean;
  created_at: string;
  products: {
    name: string;
  };
  suppliers: {
    id: string;
    name: string;
    contact_email: string | null;
  };
}

export const Vendas = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    try {
      const { data, error } = await supabase
        .from('sales')
        .select(`
          *,
          products (
            name
          ),
          suppliers (
            id,
            name,
            contact_email
          )
        `)
        .order('created_at', { ascending: false });

      if (data && !error) {
        setSales(data as Sale[]);
      }
    } catch (error) {
      console.error('Error loading sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaySupplier = (sale: Sale) => {
    setSelectedSale(sale);
    setShowPaymentModal(true);
  };

  const confirmPayment = async () => {
    if (!selectedSale) return;

    const { error } = await supabase
      .from('sales')
      .update({ supplier_paid: true })
      .eq('id', selectedSale.id);

    if (!error) {
      setShowPaymentModal(false);
      setSelectedSale(null);
      loadSales();
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-500/10 text-yellow-400',
      paid: 'bg-blue-500/10 text-blue-400',
      shipped: 'bg-purple-500/10 text-purple-400',
      delivered: 'bg-green-500/10 text-green-400',
      cancelled: 'bg-red-500/10 text-red-400',
    };
    return colors[status as keyof typeof colors] || colors.pending;
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'Pendente',
      paid: 'Pago',
      shipped: 'Enviado',
      delivered: 'Entregue',
      cancelled: 'Cancelado',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);
  const unpaidCount = sales.filter((sale) => !sale.supplier_paid).length;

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
        <h1 className="text-3xl font-bold text-white mb-2">Vendas</h1>
        <p className="text-slate-400">Gerencie todas as suas vendas</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <ShoppingCart className="text-blue-400" size={20} />
            </div>
            <p className="text-slate-400 text-sm">Total de Vendas</p>
          </div>
          <p className="text-3xl font-bold text-white">{sales.length}</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-500/10">
              <DollarSign className="text-green-400" size={20} />
            </div>
            <p className="text-slate-400 text-sm">Receita Total</p>
          </div>
          <p className="text-3xl font-bold text-white">R$ {totalRevenue.toFixed(2)}</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-yellow-500/10">
              <DollarSign className="text-yellow-400" size={20} />
            </div>
            <p className="text-slate-400 text-sm">Fornecedores Não Pagos</p>
          </div>
          <p className="text-3xl font-bold text-white">{unpaidCount}</p>
        </div>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Cliente</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Produto</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Fornecedor</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Valor</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Status</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Ação</th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">
                    Nenhuma venda encontrada
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale.id} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors">
                    <td className="py-4 px-4 text-white">{sale.customer_name}</td>
                    <td className="py-4 px-4 text-white">{sale.products.name}</td>
                    <td className="py-4 px-4 text-slate-300">{sale.suppliers.name}</td>
                    <td className="py-4 px-4 text-white font-semibold">R$ {sale.amount.toFixed(2)}</td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(sale.status)}`}>
                        {getStatusLabel(sale.status)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {!sale.supplier_paid ? (
                        <button
                          onClick={() => handlePaySupplier(sale)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-all"
                        >
                          Pagar Fornecedor
                        </button>
                      ) : (
                        <span className="text-green-400 text-sm font-medium">✓ Pago</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showPaymentModal && selectedSale && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl border border-slate-700 max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Pagar Fornecedor</h2>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                <p className="text-sm text-slate-400 mb-1">Fornecedor</p>
                <p className="text-white font-medium">{selectedSale.suppliers.name}</p>
              </div>

              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                <p className="text-sm text-slate-400 mb-1">Valor a Pagar</p>
                <p className="text-2xl text-white font-bold">R$ {selectedSale.amount.toFixed(2)}</p>
              </div>

              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                <p className="text-sm text-slate-400 mb-2">PIX do Fornecedor</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={selectedSale.suppliers.contact_email || 'pix@fornecedor.com'}
                    readOnly
                    className="flex-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                  />
                  <button className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-all">
                    <Copy size={18} />
                  </button>
                </div>
              </div>

              <div className="bg-blue-950/30 border border-blue-500/30 rounded-lg p-4">
                <p className="text-blue-400 text-sm">
                  Após realizar o pagamento via PIX, confirme abaixo para atualizar o status.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 px-4 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmPayment}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg hover:from-green-700 hover:to-green-600 transition-all shadow-lg shadow-green-500/30"
                >
                  Confirmar Pagamento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
