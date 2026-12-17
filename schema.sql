CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  stock INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_products_active_created ON products(active, created_at DESC);

INSERT INTO products(name,category,price,description,image,stock,active)
SELECT 'هدفون بی‌سیم','هدفون',1250000,'صدای شفاف، طراحی سبک','',8,1
WHERE NOT EXISTS (SELECT 1 FROM products);
INSERT INTO products(name,category,price,description,image,stock,active)
SELECT 'شارژر سریع','شارژر',890000,'شارژ سریع و ایمن','',12,1
WHERE (SELECT COUNT(*) FROM products)=1;
INSERT INTO products(name,category,price,description,image,stock,active)
SELECT 'قاب محافظ','قاب',320000,'محافظت با طراحی مینیمال','',20,1
WHERE (SELECT COUNT(*) FROM products)=2;
INSERT INTO products(name,category,price,description,image,stock,active)
SELECT 'کابل شارژ','کابل',210000,'مقاوم و مناسب استفاده روزانه','',25,1
WHERE (SELECT COUNT(*) FROM products)=3;
