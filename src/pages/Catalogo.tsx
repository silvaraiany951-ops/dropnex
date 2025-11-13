import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../lib/supabase';
import { Package, Heart, ShoppingBag, Search, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  supplier_id: string;
  suppliers: {
    id: string;
    name: string;
    logo_url: string | null;
  };
}

interface Supplier {
  id: string;
  name: string;
  logo_url: string | null;
}

export const Catalogo = () => {
  const { theme } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 10;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsResult, suppliersResult, favoritesResult] = await Promise.all([
        supabase
          .from('products')
          .select(`
            *,
            suppliers (
              id,
              name,
              logo_url
            )
          `)
          .eq('status', 'active')
          .order('created_at', { ascending: false }),
        supabase
          .from('suppliers')
          .select('id, name, logo_url')
          .eq('status', 'active')
          .order('name', { ascending: true }),
        supabase.from('favorite_suppliers').select('supplier_id'),
      ]);

      if (productsResult.data) {
        setProducts(productsResult.data as Product[]);
      }

      if (suppliersResult.data) {
        setSuppliers(suppliersResult.data);
      }

      if (favoritesResult.data) {
        setFavorites(new Set(favoritesResult.data.map((f) => f.supplier_id)));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (supplierId: string) => {
    if (!user) return;

    const isFavorite = favorites.has(supplierId);

    if (isFavorite) {
      await supabase
        .from('favorite_suppliers')
        .delete()
        .eq('user_id', user.id)
        .eq('supplier_id', supplierId);

      setFavorites((prev) => {
        const newSet = new Set(prev);
        newSet.delete(supplierId);
        return newSet;
      });
    } else {
      await supabase.from('favorite_suppliers').insert([
        {
          user_id: user.id,
          supplier_id: supplierId,
        },
      ]);

      setFavorites((prev) => new Set(prev).add(supplierId));
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.suppliers.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSupplier = selectedSupplier === '' || product.supplier_id === selectedSupplier;

    return matchesSearch && matchesSupplier;
  });

  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const selectedSupplierName = selectedSupplier
    ? suppliers.find((s) => s.id === selectedSupplier)?.name
    : null;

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
        <h1 className={`text-3xl font-bold mb-2 tracking-tight ${
          theme === 'dark' ? 'text-white' : 'text-slate-900'
        }`}>
          Catálogo de Produtos
        </h1>
        <p className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>
          Explore produtos dos nossos fornecedores
        </p>
      </div>

      <div className={`backdrop-blur-sm rounded-xl border p-6 ${
        theme === 'dark'
          ? 'bg-slate-800/40 border-slate-700/50'
          : 'bg-white border-slate-200'
      }`}>
        <h3 className={`text-lg font-bold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-slate-900'
        }`}>
          Filtros
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Fornecedor
            </label>
            <div className="relative">
              <button
                ref={buttonRef}
                onClick={() => {
                  if (buttonRef.current) {
                    const rect = buttonRef.current.getBoundingClientRect();
                    setDropdownPosition({
                      top: rect.bottom + window.scrollY,
                      left: rect.left + window.scrollX,
                      width: rect.width
                    });
                  }
                  setIsDropdownOpen(!isDropdownOpen);
                  setCurrentPage(1);
                }}
                className={`w-full px-4 py-3 rounded-lg text-left flex items-center justify-between transition-all border ${
                  theme === 'dark'
                    ? 'bg-slate-900/50 border-slate-700 text-white hover:border-slate-600'
                    : 'bg-slate-50 border-slate-300 text-slate-900 hover:border-slate-400'
                }`}
              >
                <span className={selectedSupplier ? '' : theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}>
                  {selectedSupplierName || 'Selecione um fornecedor...'}
                </span>
                <ChevronDown
                  size={20}
                  className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''} ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}
                />
              </button>

              {isDropdownOpen && createPortal(
                <>
                  <div
                    className="fixed inset-0 z-[99998]"
                    onClick={() => setIsDropdownOpen(false)}
                  />
                  <div
                    className={`fixed z-[99999] rounded-lg border-2 shadow-2xl overflow-hidden max-h-60 overflow-y-auto ${
                    theme === 'dark'
                      ? 'bg-slate-800 border-blue-500/50'
                      : 'bg-white border-blue-400'
                  }`}
                    style={{
                      top: `${dropdownPosition.top + 8}px`,
                      left: `${dropdownPosition.left}px`,
                      width: `${dropdownPosition.width}px`
                    }}
                  >
                    <button
                      onClick={() => {
                        setSelectedSupplier('');
                        setIsDropdownOpen(false);
                        setCurrentPage(1);
                      }}
                      className={`w-full px-4 py-3 text-left transition-colors border-b ${
                        selectedSupplier === ''
                          ? theme === 'dark'
                            ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                            : 'bg-blue-50 text-blue-600 border-blue-200'
                          : theme === 'dark'
                          ? 'hover:bg-slate-700 text-slate-200 border-slate-700'
                          : 'hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      Selecione um fornecedor...
                    </button>
                    {suppliers.map((supplier, index) => (
                      <button
                        key={supplier.id}
                        onClick={() => {
                          setSelectedSupplier(supplier.id);
                          setIsDropdownOpen(false);
                          setCurrentPage(1);
                        }}
                        className={`w-full px-4 py-3 text-left transition-colors font-medium ${
                          index < suppliers.length - 1 ? 'border-b' : ''
                        } ${
                          selectedSupplier === supplier.id
                            ? theme === 'dark'
                              ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                            : theme === 'dark'
                            ? 'hover:bg-slate-700 text-white border-slate-700'
                            : 'hover:bg-slate-50 text-slate-900 border-slate-200'
                        }`}
                      >
                        {supplier.name}
                      </button>
                    ))}
                  </div>
                </>,
                document.body
              )}
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Nome do Produto
            </label>
            <div className="relative">
              <Search
                className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}
                size={20}
              />
              <input
                type="text"
                placeholder="Pesquisar por nome..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className={`w-full pl-10 pr-4 py-3 rounded-lg transition-all border ${
                  theme === 'dark'
                    ? 'bg-slate-900/50 border-slate-700 text-white placeholder-slate-500 focus:border-blue-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500'
                } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
              />
            </div>
          </div>
        </div>
      </div>

      {!selectedSupplier ? (
        <div className={`backdrop-blur-sm rounded-xl border p-12 text-center ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/50'
            : 'bg-white border-slate-200'
        }`}>
          <Package
            size={48}
            className={`mx-auto mb-4 ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`}
          />
          <p className={`text-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
            Selecione um fornecedor para ver os produtos
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className={`backdrop-blur-sm rounded-xl border p-12 text-center ${
          theme === 'dark'
            ? 'bg-slate-800/40 border-slate-700/50'
            : 'bg-white border-slate-200'
        }`}>
          <Package
            size={48}
            className={`mx-auto mb-4 ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`}
          />
          <p className={`text-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
            Nenhum produto encontrado para este fornecedor
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {paginatedProducts.map((product) => (
            <div
              key={product.id}
              className={`backdrop-blur-sm rounded-xl border overflow-hidden transition-all group ${
                theme === 'dark'
                  ? 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-lg'
              }`}
            >
              <div className={`relative h-48 overflow-hidden ${
                theme === 'dark' ? 'bg-slate-900/50' : 'bg-slate-100'
              }`}>
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package
                      size={48}
                      className={theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}
                    />
                  </div>
                )}

                <div className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-2 backdrop-blur-md rounded-full bg-slate-900/80 border border-slate-700/50">
                  {product.suppliers.logo_url ? (
                    <img
                      src={product.suppliers.logo_url}
                      alt={product.suppliers.name}
                      className="w-5 h-5 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 bg-slate-700">
                      <Package size={12} className="text-slate-400" />
                    </div>
                  )}
                  <span className="text-xs text-white font-medium truncate max-w-[150px]">
                    {product.suppliers.name}
                  </span>
                </div>

                <button
                  onClick={() => toggleFavorite(product.suppliers.id)}
                  className={`absolute top-3 right-3 p-2 backdrop-blur-sm rounded-full transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-900/80 hover:bg-slate-800'
                      : 'bg-white/90 hover:bg-white shadow-sm'
                  }`}
                >
                  <Heart
                    size={20}
                    className={
                      favorites.has(product.suppliers.id)
                        ? 'fill-red-500 text-red-500'
                        : theme === 'dark'
                        ? 'text-slate-400'
                        : 'text-slate-600'
                    }
                  />
                </button>
              </div>

              <div className="p-4">
                <h3 className={`font-semibold mb-2 line-clamp-2 min-h-[2.5rem] ${
                  theme === 'dark' ? 'text-white' : 'text-slate-900'
                }`}>
                  {product.name}
                </h3>

                {product.description && (
                  <p className={`text-sm mb-3 line-clamp-2 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                  }`}>
                    {product.description}
                  </p>
                )}

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className={`text-2xl font-bold ${
                      theme === 'dark' ? 'text-white' : 'text-slate-900'
                    }`}>
                      R$ {product.price.toFixed(2)}
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>
                      {product.stock} em estoque
                    </p>
                  </div>
                </div>

                <button className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white py-2 rounded-lg font-medium hover:from-blue-700 hover:to-blue-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30">
                  <ShoppingBag size={18} />
                  Importar
                </button>
              </div>
            </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className={`flex items-center justify-center gap-2 mt-8 flex-wrap ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  currentPage === 1
                    ? theme === 'dark'
                      ? 'bg-slate-800/40 text-slate-600 cursor-not-allowed'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : theme === 'dark'
                    ? 'bg-slate-800/80 hover:bg-slate-700/80 text-white border border-slate-700'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm'
                }`}
              >
                <ChevronLeft size={18} />
                Anterior
              </button>

              {getPageNumbers().map((page, index) => (
                page === '...' ? (
                  <span
                    key={`ellipsis-${index}`}
                    className={`px-3 py-2 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page as number)}
                    className={`min-w-[40px] px-4 py-2 rounded-lg font-medium transition-all ${
                      currentPage === page
                        ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30'
                        : theme === 'dark'
                        ? 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm'
                    }`}
                  >
                    {page}
                  </button>
                )
              ))}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  currentPage === totalPages
                    ? theme === 'dark'
                      ? 'bg-slate-800/40 text-slate-600 cursor-not-allowed'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : theme === 'dark'
                    ? 'bg-slate-800/80 hover:bg-slate-700/80 text-white border border-slate-700'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm'
                }`}
              >
                Próxima
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
