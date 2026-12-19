import Product from '../models/Product.js';

// GET /api/products?search=lawn&category=western-stitched&minPrice=1000&maxPrice=5000&featured=true&sort=price
export async function getProducts(req, res) {
  const { search, category, minPrice, maxPrice, featured, sort } = req.query;
  const filter = {};

  if (typeof search === 'string' && search.trim()) {
    // escape special characters so the search text is treated as plain text
    const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.name = { $regex: safe, $options: 'i' };
  }
  if (typeof category === 'string' && category) filter.category = category;
  if (featured === 'true') filter.featured = true;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const sortOptions = {
    price: { price: 1 },
    '-price': { price: -1 },
    newest: { createdAt: -1 },
  };

  const products = await Product.find(filter).sort(sortOptions[sort] || { createdAt: -1 });
  res.json(products);
}

// GET /api/products/:id
export async function getProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
}

// POST /api/products  (admin)
export async function createProduct(req, res) {
  const product = await Product.create(req.body);
  res.status(201).json(product);
}

// PUT /api/products/:id  (admin)
export async function updateProduct(req, res) {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
}

// DELETE /api/products/:id  (admin)
export async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.sendStatus(204);
}