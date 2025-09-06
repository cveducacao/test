import { Produto } from '@/shared/types';
import { safeImageUrl } from '@/lib/img-url';

interface ProductCardProps {
  product: Produto;
  onClick?: () => void;
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      window.open(product.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div 
      onClick={handleClick}
      className="flex items-center gap-3 p-3 bg-white rounded-full shadow-md hover:shadow-lg hover:bg-yellow-100 transition-all cursor-pointer border border-gray-100"
    >
      <div className="h-14 w-14 min-h-14 min-w-14 rounded-xl overflow-hidden bg-white ring-1 ring-black/5 flex items-center justify-center">
        {product.image ? (
          <img
            src={safeImageUrl(product.image)}
            alt={product.nome}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const el = e.currentTarget as HTMLImageElement;
              el.style.display = "none";
            }}
          />
        ) : (
          <span className="text-xs font-bold">IMG</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-medium text-gray-900 truncate">
          {product.nome}
        </h3>
      </div>
    </div>
  );
}
