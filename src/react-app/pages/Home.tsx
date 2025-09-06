import { useState, useEffect } from 'react';
import SearchBar from '@/react-app/components/SearchBar';
import ProductCard from '@/react-app/components/ProductCard';
import CategoryCard from '@/react-app/components/CategoryCard';
import { useProducts } from '@/react-app/hooks/useProducts';

const CATEGORIES = [
  { title: 'Casa & Organização', emoji: '🏠', categoryKey: 'casa-organizacao' },
  { title: 'Limpeza & Cuidados Domésticos', emoji: '🧹', categoryKey: 'limpeza-cuidados' },
  { title: 'Eletroportáteis & Tecnologia', emoji: '⚡', categoryKey: 'eletroportateis-tecnologia' },
  { title: 'Moda & Acessórios', emoji: '👗', categoryKey: 'moda-acessorios' },
  { title: 'Mamãe & Bebê', emoji: '👶', categoryKey: 'mamae-bebe' },
  { title: 'Saúde & Bem-estar', emoji: '💆', categoryKey: 'saude-bem-estar' },
];

export default function Home() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const { products, loading, error } = useProducts(debouncedSearch);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFB830' }}>
      {/* Header */}
      <div className="shadow-sm" style={{ backgroundColor: '#FFB830' }}>
        <div className="container mx-auto px-4 py-6">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img
              src="https://all4youzone.com.br/logo/LOGOALL4YOUZONE.png.png"
              alt="All4YouZone"
              className="h-20 w-20 md:h-28 md:w-28 mx-auto shadow-lg object-contain"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
          
          {/* Title */}
          <div className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Pesquise seu produto
            </h1>
          </div>
          
          {/* Search */}
          <div className="mb-6">
            <SearchBar 
              value={search}
              onChange={setSearch}
              placeholder="Pesquise seu produto"
            />
          </div>
          
          {/* Categories - Only show when no search */}
          {!search && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 text-center">
                Categorias
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {CATEGORIES.map((category) => (
                  <CategoryCard
                    key={category.categoryKey}
                    title={category.title}
                    emoji={category.emoji}
                    categoryKey={category.categoryKey}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-6">
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {!loading && !error && products.length === 0 && search && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              Nenhum resultado encontrado
            </p>
          </div>
        )}

        {!loading && products.length > 0 && search && (
          <>
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Resultados da pesquisa
              </h3>
            </div>
            <div className="space-y-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
