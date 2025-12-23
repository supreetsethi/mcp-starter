import express from 'express';
import cors from 'cors';
import productsRouter from './routes/products.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(`📥 ${new Date().toISOString()} | ${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/api/products', productsRouter);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'Products API',
        timestamp: new Date().toISOString()
    });
});

// Root endpoint with API documentation
app.get('/', (req, res) => {
    res.json({
        service: '🛒 E-Commerce Products API',
        version: '1.0.0',
        endpoints: {
            'GET /api/products': 'List all products (supports filtering)',
            'GET /api/products/:id': 'Get product by ID',
            'GET /api/products/search?q=term': 'Search products',
            'GET /api/products/categories': 'List all categories',
            'GET /api/products/category/:name': 'Products by category',
            'GET /api/products/stock/low': 'Low stock products',
            'GET /health': 'Health check'
        },
        filters: {
            category: 'Filter by category name',
            subcategory: 'Filter by subcategory',
            brand: 'Filter by brand',
            minPrice: 'Minimum price',
            maxPrice: 'Maximum price',
            inStock: 'Only in-stock items (true/false)'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════╗
║                                                    ║
║   🛒 E-Commerce Products API                       ║
║                                                    ║
║   Server running on: http://localhost:${PORT}         ║
║                                                    ║
║   Endpoints:                                       ║
║   • GET /api/products        - List products       ║
║   • GET /api/products/:id    - Get by ID           ║
║   • GET /api/products/search - Search products     ║
║   • GET /api/products/categories - Categories      ║
║                                                    ║
╚════════════════════════════════════════════════════╝
  `);
});
