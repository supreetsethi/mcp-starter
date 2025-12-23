import { Router } from 'express';
import { products, getCategories } from '../data/products.js';

const router = Router();

/**
 * GET /api/products
 * Get all products with optional filtering
 * Query params: category, subcategory, minPrice, maxPrice, inStock
 */
router.get('/', (req, res) => {
    let result = [...products];

    const { category, subcategory, minPrice, maxPrice, inStock, brand } = req.query;

    if (category) {
        result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (subcategory) {
        result = result.filter(p => p.subcategory.toLowerCase() === subcategory.toLowerCase());
    }

    if (brand) {
        result = result.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
    }

    if (minPrice) {
        result = result.filter(p => p.price >= parseFloat(minPrice));
    }

    if (maxPrice) {
        result = result.filter(p => p.price <= parseFloat(maxPrice));
    }

    if (inStock === 'true') {
        result = result.filter(p => p.stock > 0);
    }

    res.json({
        success: true,
        count: result.length,
        data: result
    });
});

/**
 * GET /api/products/search
 * Search products by name or description
 */
router.get('/search', (req, res) => {
    const { q } = req.query;

    if (!q) {
        return res.status(400).json({
            success: false,
            error: 'Search query "q" is required'
        });
    }

    const searchTerm = q.toLowerCase();
    const result = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        p.brand.toLowerCase().includes(searchTerm) ||
        p.category.toLowerCase().includes(searchTerm) ||
        p.subcategory.toLowerCase().includes(searchTerm)
    );

    res.json({
        success: true,
        query: q,
        count: result.length,
        data: result
    });
});

/**
 * GET /api/products/categories
 * Get all categories and subcategories
 */
router.get('/categories', (req, res) => {
    res.json({
        success: true,
        data: getCategories()
    });
});

/**
 * GET /api/products/:id
 * Get a single product by ID
 */
router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const product = products.find(p => p.id === id);

    if (!product) {
        return res.status(404).json({
            success: false,
            error: `Product with ID ${id} not found`
        });
    }

    res.json({
        success: true,
        data: product
    });
});

/**
 * GET /api/products/category/:category
 * Get products by category
 */
router.get('/category/:category', (req, res) => {
    const category = req.params.category.toLowerCase();
    const result = products.filter(p => p.category.toLowerCase() === category);

    res.json({
        success: true,
        category: req.params.category,
        count: result.length,
        data: result
    });
});

/**
 * GET /api/products/stock/low
 * Get products with low stock (less than 20)
 */
router.get('/stock/low', (req, res) => {
    const result = products.filter(p => p.stock < 20);

    res.json({
        success: true,
        count: result.length,
        data: result
    });
});

export default router;
