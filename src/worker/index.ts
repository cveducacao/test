import { Hono } from "hono";
import { zValidator } from '@hono/zod-validator';
import { cors } from 'hono/cors';
import { CreateProdutoSchema, UpdateProdutoSchema, AdminLoginSchema } from '@/shared/types';

const app = new Hono<{ Bindings: Env }>();

// CORS middleware
app.use('*', cors());

// Utility functions
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}



// Rate limiting store (in-memory for simplicity)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 10;
  
  const current = rateLimitStore.get(ip);
  if (!current || now > current.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }
  
  if (current.count >= maxRequests) {
    return false;
  }
  
  current.count++;
  return true;
}

// OG Scraper endpoint
app.get('/api/og-scraper', async (c) => {
  const url = c.req.query('url');
  const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown';
  
  if (!checkRateLimit(ip)) {
    return c.json({ error: 'Rate limit exceeded' }, 429);
  }
  
  if (!url) {
    return c.json({ error: 'URL parameter is required' }, 400);
  }
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; All4YouZone/1.0; +https://all4youzone.com.br)'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const html = await response.text();
    
    // Extract OG image
    let imageUrl = '';
    
    // Try og:image first
    const ogImageMatch = html.match(/<meta[^>]*property=["|']og:image["|'][^>]*content=["|']([^"|']*)["|']/i);
    if (ogImageMatch) {
      imageUrl = ogImageMatch[1];
    }
    
    // Try twitter:image if no og:image
    if (!imageUrl) {
      const twitterImageMatch = html.match(/<meta[^>]*name=["|']twitter:image["|'][^>]*content=["|']([^"|']*)["|']/i);
      if (twitterImageMatch) {
        imageUrl = twitterImageMatch[1];
      }
    }
    
    // Try link rel="image_src" if no twitter:image
    if (!imageUrl) {
      const linkImageMatch = html.match(/<link[^>]*rel=["|']image_src["|'][^>]*href=["|']([^"|']*)["|']/i);
      if (linkImageMatch) {
        imageUrl = linkImageMatch[1];
      }
    }
    
    // Make URL absolute if relative
    if (imageUrl && !imageUrl.startsWith('http')) {
      const baseUrl = new URL(url);
      imageUrl = new URL(imageUrl, baseUrl.origin).toString();
    }
    
    // Fallback generic thumbnail
    if (!imageUrl) {
      imageUrl = 'https://via.placeholder.com/150x150?text=Produto';
    }
    
    return c.json({ imageUrl });
  } catch (error) {
    console.error('OG Scraper error:', error);
    return c.json({ imageUrl: 'https://via.placeholder.com/150x150?text=Produto' });
  }
});

// Admin login
app.post('/api/admin/login', zValidator('json', AdminLoginSchema), async (c) => {
  const { password } = c.req.valid('json');
  
  if (password === 'okay.admin/28') {
    const token = generateId() + generateId(); // Simple token
    return c.json({ token });
  }
  
  return c.json({ error: 'Invalid password' }, 401);
});

// Verify admin token (middleware-like function)
function verifyAdminToken(token: string): boolean {
  // In a real app, you'd store and verify tokens properly
  // For this demo, we just check if it's a valid format
  return Boolean(token && token.length >= 10);
}

// Get all products (with optional search and category filter)
app.get('/api/produtos', async (c) => {
  const db = c.env.DB;
  const search = c.req.query('search');
  const category = c.req.query('category');
  const limit = parseInt(c.req.query('limit') || '30');
  const isAdmin = c.req.query('admin') === 'true';
  
  let query = 'SELECT * FROM produtos';
  let params: any[] = [];
  let conditions: string[] = [];
  
  if (search) {
    const normalizedSearch = normalizeText(search);
    conditions.push('LOWER(nome) LIKE ?');
    params.push(`%${normalizedSearch}%`);
  }
  
  if (category) {
    // Direct category filtering using the categoria column
    conditions.push('categoria = ?');
    params.push(category);
  }
  
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  
  query += ' ORDER BY created_at DESC';
  
  if (!isAdmin && !search) {
    query += ' LIMIT ?';
    params.push(limit);
  }
  
  const result = await db.prepare(query).bind(...params).all();
  return c.json(result.results || []);
});

// Get single product
app.get('/api/produtos/:id', async (c) => {
  const db = c.env.DB;
  const id = c.req.param('id');
  
  const result = await db.prepare('SELECT * FROM produtos WHERE id = ?').bind(id).first();
  
  if (!result) {
    return c.json({ error: 'Product not found' }, 404);
  }
  
  return c.json(result);
});

// Create product (admin only)
app.post('/api/produtos', zValidator('json', CreateProdutoSchema), async (c) => {
  const token = c.req.header('authorization')?.replace('Bearer ', '');
  
  if (!verifyAdminToken(token || '')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  
  const db = c.env.DB;
  const { nome, url, image: providedImage, categoria } = c.req.valid('json');
  
  const id = generateId();
  const now = new Date().toISOString();
  
  // Use provided image URL or get image from scraper
  let image = '';
  if (providedImage) {
    image = providedImage;
  } else {
    try {
      const scraperResponse = await fetch(`${c.req.url.split('/api')[0]}/api/og-scraper?url=${encodeURIComponent(url)}`);
      const scraperData = await scraperResponse.json() as { imageUrl: string };
      image = scraperData.imageUrl;
    } catch (error) {
      console.error('Failed to scrape image:', error);
      image = 'https://via.placeholder.com/150x150?text=Produto';
    }
  }
  
  await db.prepare(
    'INSERT INTO produtos (id, nome, url, image, categoria, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(id, nome, url, image, categoria, now, now).run();
  
  const newProduct = await db.prepare('SELECT * FROM produtos WHERE id = ?').bind(id).first();
  return c.json(newProduct, 201);
});

// Update product (admin only)
app.put('/api/produtos/:id', zValidator('json', UpdateProdutoSchema), async (c) => {
  const token = c.req.header('authorization')?.replace('Bearer ', '');
  
  if (!verifyAdminToken(token || '')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  
  const db = c.env.DB;
  const id = c.req.param('id');
  const updates = c.req.valid('json');
  
  const existing = await db.prepare('SELECT * FROM produtos WHERE id = ?').bind(id).first() as any;
  if (!existing) {
    return c.json({ error: 'Product not found' }, 404);
  }
  
  const now = new Date().toISOString();
  let image = existing.image;
  
  // If image URL is provided, use it
  if (updates.image !== undefined) {
    image = updates.image;
  } else if (updates.url && updates.url !== existing.url) {
    // If URL changed but no image provided, scrape new image
    try {
      const scraperResponse = await fetch(`${c.req.url.split('/api')[0]}/api/og-scraper?url=${encodeURIComponent(updates.url)}`);
      const scraperData = await scraperResponse.json() as { imageUrl: string };
      image = scraperData.imageUrl;
    } catch (error) {
      console.error('Failed to scrape image:', error);
    }
  }
  
  const nome = updates.nome || existing.nome;
  const url = updates.url || existing.url;
  const categoria = updates.categoria || existing.categoria;
  
  await db.prepare(
    'UPDATE produtos SET nome = ?, url = ?, image = ?, categoria = ?, updated_at = ? WHERE id = ?'
  ).bind(nome, url, image, categoria, now, id).run();
  
  const updatedProduct = await db.prepare('SELECT * FROM produtos WHERE id = ?').bind(id).first();
  return c.json(updatedProduct);
});

// Refresh product image (admin only)
app.post('/api/produtos/:id/refresh-image', async (c) => {
  const token = c.req.header('authorization')?.replace('Bearer ', '');
  
  if (!verifyAdminToken(token || '')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  
  const db = c.env.DB;
  const id = c.req.param('id');
  
  const existing = await db.prepare('SELECT * FROM produtos WHERE id = ?').bind(id).first() as any;
  if (!existing) {
    return c.json({ error: 'Product not found' }, 404);
  }
  
  // Scrape new image
  let image = '';
  try {
    const scraperResponse = await fetch(`${c.req.url.split('/api')[0]}/api/og-scraper?url=${encodeURIComponent(existing.url)}`);
    const scraperData = await scraperResponse.json() as { imageUrl: string };
    image = scraperData.imageUrl;
  } catch (error) {
    console.error('Failed to scrape image:', error);
    image = 'https://via.placeholder.com/150x150?text=Produto';
  }
  
  const now = new Date().toISOString();
  await db.prepare(
    'UPDATE produtos SET image = ?, updated_at = ? WHERE id = ?'
  ).bind(image, now, id).run();
  
  const updatedProduct = await db.prepare('SELECT * FROM produtos WHERE id = ?').bind(id).first();
  return c.json(updatedProduct);
});

// Delete product (admin only)
app.delete('/api/produtos/:id', async (c) => {
  const token = c.req.header('authorization')?.replace('Bearer ', '');
  
  if (!verifyAdminToken(token || '')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  
  const db = c.env.DB;
  const id = c.req.param('id');
  
  const existing = await db.prepare('SELECT * FROM produtos WHERE id = ?').bind(id).first();
  if (!existing) {
    return c.json({ error: 'Product not found' }, 404);
  }
  
  await db.prepare('DELETE FROM produtos WHERE id = ?').bind(id).run();
  return c.json({ message: 'Product deleted successfully' });
});

export default app;
