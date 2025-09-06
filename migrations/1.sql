
CREATE TABLE produtos (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  url TEXT NOT NULL,
  image TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_produtos_created_at ON produtos(created_at DESC);
CREATE INDEX idx_produtos_nome ON produtos(nome);
