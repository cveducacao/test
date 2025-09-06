import { useState, useEffect } from 'react';
import { Produto } from '@/shared/types';

export function useProducts(search: string = '', isAdmin: boolean = false, category: string = '') {
  const [products, setProducts] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (isAdmin) params.append('admin', 'true');
      if (category) params.append('category', category);
      
      const response = await fetch(`/api/produtos?${params}`);
      if (!response.ok) {
        throw new Error('Erro ao carregar produtos');
      }
      
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, isAdmin, category]);

  useEffect(() => {
    const handleProductsChanged = () => {
      fetchProducts();
    };

    window.addEventListener('produtos:changed', handleProductsChanged);
    return () => {
      window.removeEventListener('produtos:changed', handleProductsChanged);
    };
  }, []);

  return { products, loading, error, refetch: fetchProducts };
}

export function useAdminActions(token: string | null) {
  const [loading, setLoading] = useState(false);

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const createProduct = async (data: { nome: string; url: string; image?: string; categoria: string }) => {
    setLoading(true);
    try {
      const response = await fetch('/api/produtos', {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao criar produto');
      }
      
      const result = await response.json();
      window.dispatchEvent(new Event('produtos:changed'));
      return result;
    } finally {
      setLoading(false);
    }
  };

  const updateProduct = async (id: string, data: { nome?: string; url?: string; image?: string; categoria?: string }) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/produtos/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao atualizar produto');
      }
      
      const result = await response.json();
      window.dispatchEvent(new Event('produtos:changed'));
      return result;
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/produtos/${id}`, {
        method: 'DELETE',
        headers,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao deletar produto');
      }
      
      const result = await response.json();
      window.dispatchEvent(new Event('produtos:changed'));
      return result;
    } finally {
      setLoading(false);
    }
  };

  const refreshImage = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/produtos/${id}/refresh-image`, {
        method: 'POST',
        headers,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao atualizar imagem');
      }
      
      const result = await response.json();
      window.dispatchEvent(new Event('produtos:changed'));
      return result;
    } finally {
      setLoading(false);
    }
  };

  return {
    createProduct,
    updateProduct,
    deleteProduct,
    refreshImage,
    loading,
  };
}
