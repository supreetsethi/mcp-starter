/**
 * MCP (Model Context Protocol) Server for E-Commerce Products
 * 
 * This server exposes tools that allow LLMs to interact with the Products API.
 * It acts as a bridge between the AI and the backend data.
 * 
 * FLOW:
 * ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
 * │  LLM/Chat   │────▶│  MCP Server │────▶│ Products    │
 * │  Client     │◀────│  (This)     │◀────│ API         │
 * └─────────────┘     └─────────────┘     └─────────────┘
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Configuration
const PRODUCTS_API_BASE = process.env.PRODUCTS_API_URL || 'http://localhost:3001';

/**
 * Helper function to make API calls to the Products API
 */
async function callProductsAPI(endpoint) {
    try {
        const response = await fetch(`${PRODUCTS_API_BASE}${endpoint}`);
        if (!response.ok) {
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        return { success: false, error: error.message };
    }
}

/**
 * Format product for display
 */
function formatProduct(product) {
    return `
📦 ${product.name}
   ID: ${product.id}
   Category: ${product.category} > ${product.subcategory}
   Brand: ${product.brand}
   Price: ₹${product.price.toLocaleString('en-IN')}
   Stock: ${product.stock} units
   Rating: ${'⭐'.repeat(Math.round(product.rating))} (${product.rating})
   Description: ${product.description}
  `.trim();
}

/**
 * Format products list
 */
function formatProductsList(products) {
    if (!products || products.length === 0) {
        return 'No products found matching your criteria.';
    }
    return products.map(formatProduct).join('\n\n');
}

// Create MCP Server
const server = new Server(
    {
        name: 'products-mcp-server',
        version: '1.0.0',
    },
    {
        capabilities: {
            tools: {},
        },
    }
);

/**
 * Define available tools
 * These are the actions the LLM can take
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: 'list_all_products',
                description: 'Get a list of all available products in the store. Use this when the user wants to see all products or browse the catalog.',
                inputSchema: {
                    type: 'object',
                    properties: {},
                    required: [],
                },
            },
            {
                name: 'get_product_by_id',
                description: 'Get detailed information about a specific product using its ID. Use this when the user asks about a specific product by ID number.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        productId: {
                            type: 'number',
                            description: 'The unique ID of the product',
                        },
                    },
                    required: ['productId'],
                },
            },
            {
                name: 'search_products',
                description: 'Search for products by name, description, brand, or category. Use this when the user is looking for specific types of products or has a search query.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        query: {
                            type: 'string',
                            description: 'Search term to find products (e.g., "iPhone", "laptop", "headphones")',
                        },
                    },
                    required: ['query'],
                },
            },
            {
                name: 'get_products_by_category',
                description: 'Get all products in a specific category. Categories include: Electronics, Home Appliances, Fashion, Books.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        category: {
                            type: 'string',
                            description: 'Category name (Electronics, Home Appliances, Fashion, Books)',
                        },
                    },
                    required: ['category'],
                },
            },
            {
                name: 'get_categories',
                description: 'Get a list of all product categories and their subcategories. Use this when the user wants to know what types of products are available.',
                inputSchema: {
                    type: 'object',
                    properties: {},
                    required: [],
                },
            },
            {
                name: 'filter_products_by_price',
                description: 'Find products within a specific price range. Use this when the user specifies a budget or price constraints.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        minPrice: {
                            type: 'number',
                            description: 'Minimum price in INR (optional, defaults to 0)',
                        },
                        maxPrice: {
                            type: 'number',
                            description: 'Maximum price in INR (optional)',
                        },
                        category: {
                            type: 'string',
                            description: 'Optional category to filter within',
                        },
                    },
                    required: [],
                },
            },
            {
                name: 'check_stock',
                description: 'Check stock availability for products. Can check for a specific product or get low stock alerts.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        productId: {
                            type: 'number',
                            description: 'Optional product ID to check specific product stock',
                        },
                        lowStockOnly: {
                            type: 'boolean',
                            description: 'If true, returns only products with low stock (< 20 units)',
                        },
                    },
                    required: [],
                },
            },
        ],
    };
});

/**
 * Handle tool calls
 * This is where we execute the actual API calls based on LLM requests
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    console.error(`🔧 Tool called: ${name}`, args); // Log to stderr for debugging

    try {
        switch (name) {
            case 'list_all_products': {
                const result = await callProductsAPI('/api/products');
                if (!result.success) {
                    return { content: [{ type: 'text', text: `Error: ${result.error}` }] };
                }
                return {
                    content: [{
                        type: 'text',
                        text: `Found ${result.count} products:\n\n${formatProductsList(result.data)}`,
                    }],
                };
            }

            case 'get_product_by_id': {
                const { productId } = args;
                const result = await callProductsAPI(`/api/products/${productId}`);
                if (!result.success) {
                    return { content: [{ type: 'text', text: `Error: ${result.error}` }] };
                }
                return {
                    content: [{
                        type: 'text',
                        text: formatProduct(result.data),
                    }],
                };
            }

            case 'search_products': {
                const { query } = args;
                const result = await callProductsAPI(`/api/products/search?q=${encodeURIComponent(query)}`);
                if (!result.success) {
                    return { content: [{ type: 'text', text: `Error: ${result.error}` }] };
                }
                return {
                    content: [{
                        type: 'text',
                        text: `Search results for "${query}" (${result.count} found):\n\n${formatProductsList(result.data)}`,
                    }],
                };
            }

            case 'get_products_by_category': {
                const { category } = args;
                const result = await callProductsAPI(`/api/products/category/${encodeURIComponent(category)}`);
                if (!result.success) {
                    return { content: [{ type: 'text', text: `Error: ${result.error}` }] };
                }
                return {
                    content: [{
                        type: 'text',
                        text: `Products in "${category}" (${result.count} found):\n\n${formatProductsList(result.data)}`,
                    }],
                };
            }

            case 'get_categories': {
                const result = await callProductsAPI('/api/products/categories');
                if (!result.success) {
                    return { content: [{ type: 'text', text: `Error: ${result.error}` }] };
                }
                const formatted = result.data.map(cat =>
                    `📁 ${cat.category}\n   └─ ${cat.subcategories.join(', ')}`
                ).join('\n');
                return {
                    content: [{
                        type: 'text',
                        text: `Available Categories:\n\n${formatted}`,
                    }],
                };
            }

            case 'filter_products_by_price': {
                const { minPrice = 0, maxPrice, category } = args;
                let endpoint = `/api/products?minPrice=${minPrice}`;
                if (maxPrice) endpoint += `&maxPrice=${maxPrice}`;
                if (category) endpoint += `&category=${encodeURIComponent(category)}`;

                const result = await callProductsAPI(endpoint);
                if (!result.success) {
                    return { content: [{ type: 'text', text: `Error: ${result.error}` }] };
                }

                const priceRange = maxPrice
                    ? `₹${minPrice.toLocaleString('en-IN')} - ₹${maxPrice.toLocaleString('en-IN')}`
                    : `above ₹${minPrice.toLocaleString('en-IN')}`;

                return {
                    content: [{
                        type: 'text',
                        text: `Products in price range ${priceRange}${category ? ` in ${category}` : ''} (${result.count} found):\n\n${formatProductsList(result.data)}`,
                    }],
                };
            }

            case 'check_stock': {
                const { productId, lowStockOnly } = args;

                if (productId) {
                    const result = await callProductsAPI(`/api/products/${productId}`);
                    if (!result.success) {
                        return { content: [{ type: 'text', text: `Error: ${result.error}` }] };
                    }
                    const p = result.data;
                    const stockStatus = p.stock > 20 ? '✅ In Stock' : p.stock > 0 ? '⚠️ Low Stock' : '❌ Out of Stock';
                    return {
                        content: [{
                            type: 'text',
                            text: `Stock Status for ${p.name}:\n${stockStatus} - ${p.stock} units available`,
                        }],
                    };
                }

                if (lowStockOnly) {
                    const result = await callProductsAPI('/api/products/stock/low');
                    if (!result.success) {
                        return { content: [{ type: 'text', text: `Error: ${result.error}` }] };
                    }
                    return {
                        content: [{
                            type: 'text',
                            text: `⚠️ Low Stock Alert (${result.count} products):\n\n${formatProductsList(result.data)}`,
                        }],
                    };
                }

                return {
                    content: [{
                        type: 'text',
                        text: 'Please specify either a productId or set lowStockOnly to true.',
                    }],
                };
            }

            default:
                return {
                    content: [{
                        type: 'text',
                        text: `Unknown tool: ${name}`,
                    }],
                    isError: true,
                };
        }
    } catch (error) {
        return {
            content: [{
                type: 'text',
                text: `Error executing tool ${name}: ${error.message}`,
            }],
            isError: true,
        };
    }
});

/**
 * Start the MCP server
 */
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('🚀 MCP Products Server started and ready for connections');
}

main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
