import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import SearchBar from '@/react-app/components/SearchBar';
import ProductCard from '@/react-app/components/ProductCard';
import { useProducts } from '@/react-app/hooks/useProducts';

const CATEGORIES = {
  'casa-organizacao': {
    title: '🏠 Casa & Organização'
  },
  'limpeza-cuidados': {
    title: '🧹 Limpeza & Cuidados Domésticos'
  },
  'eletroportateis-tecnologia': {
    title: '⚡ Eletroportáteis & Tecnologia'
  },
  'moda-acessorios': {
    title: '👗 Moda & Acessórios'
  },
  'mamae-bebe': {
    title: '👶 Mamãe & Bebê'
  },
  'saude-bem-estar': {
    title: '💆 Saúde & Bem-estar'
  }
};

export default function Category() {
  const { categoryKey } = useParams<{ categoryKey: string }>();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  const category = categoryKey ? CATEGORIES[categoryKey as keyof typeof CATEGORIES] : null;
  const { products, loading, error } = useProducts(debouncedSearch, false, categoryKey);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  if (!category) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#FFB830' }}>
        <div className="container mx-auto px-4 py-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Categoria não encontrada</h1>
            <button
              onClick={() => navigate('/')}
              className="bg-white text-gray-900 px-6 py-2 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              Voltar ao início
            </button>
          </div>
        </div>
      </div>
    );
  }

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
          
          {/* Back Button and Title */}
          <div className="flex items-center mb-6">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-900 hover:text-gray-700 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="font-medium">Voltar</span>
            </button>
          </div>
          
          {/* Category Title */}
          <div className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              {category.title}
            </h1>
          </div>
          
          {/* Search */}
          <div className="mb-6">
            <SearchBar 
              value={search}
              onChange={setSearch}
              placeholder="Pesquise nesta categoria"
            />
          </div>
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

        {!loading && !error && products.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              {search ? 'Nenhum resultado encontrado nesta categoria' : 'Nenhum produto encontrado nesta categoria'}
            </p>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className="space-y-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
