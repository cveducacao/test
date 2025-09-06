import z from "zod";

export const ProdutoSchema = z.object({
  id: z.string(),
  nome: z.string(),
  url: z.string().url(),
  image: z.string().optional(),
  categoria: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Produto = z.infer<typeof ProdutoSchema>;

export const CreateProdutoSchema = z.object({
  nome: z.string().min(1),
  url: z.string().url(),
  image: z.string().optional(),
  categoria: z.string().min(1),
});

export type CreateProduto = z.infer<typeof CreateProdutoSchema>;

export const UpdateProdutoSchema = z.object({
  nome: z.string().min(1).optional(),
  url: z.string().url().optional(),
  image: z.string().optional(),
  categoria: z.string().min(1).optional(),
});

export type UpdateProduto = z.infer<typeof UpdateProdutoSchema>;

export const AdminLoginSchema = z.object({
  password: z.string(),
});

export type AdminLogin = z.infer<typeof AdminLoginSchema>;
