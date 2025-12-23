# MCP E-Commerce Demo

A learning project I built to understand how MCP (Model Context Protocol) works. It connects a local LLM to a product database through MCP tools.

## What's this about?

I wanted to figure out how AI assistants like Claude can call external tools and APIs. Turns out there's a protocol for this called MCP. So I built a simple e-commerce chatbot that can:

- Search products
- Filter by price/category  
- Check stock levels
- Get product details

The cool part? The LLM decides which tool to call based on what you ask.

## How it works

```
You: "show me laptops under 150000"
       |
       v
   LLM thinks... -> decides to call filter_products_by_price
       |
       v
   MCP Server -> Products API -> returns data
       |
       v
LLM: "Found 2 laptops: Dell XPS 15 at ₹1,59,990..."
```

## Project structure

```
mcp-ecommerce-demo/
├── products-api/     # Express REST API with mock product data
├── mcp-server/       # MCP server with 7 tools
├── chatbot/          # Ollama + MCP client
├── setup.ps1         # One-click setup script
└── run.ps1           # Starts everything
```

## Quick start

**First time setup:**
```powershell
.\setup.ps1
```
This installs Node.js deps, Ollama, and pulls the llama3.2:3b model.

**Running the demo:**
```powershell
.\run.ps1
```
Or manually:

```bash
# Terminal 1
cd products-api && npm start

# Terminal 2  
cd chatbot && npm start
```

## MCP Tools

| Tool | What it does |
|------|-------------|
| `list_all_products` | Get all products |
| `get_product_by_id` | Lookup by ID |
| `search_products` | Text search |
| `get_products_by_category` | Filter by category |
| `get_categories` | List categories |
| `filter_products_by_price` | Budget search |
| `check_stock` | Stock availability |

## Sample queries

```
> What categories do you have?
> Show me phones under 70000
> Tell me about product 5
> Any laptops in stock?
> Search for Sony headphones
```

## Requirements

- Node.js 18+
- Ollama with llama3.2:3b (has tool support)

## Why llama3.2:3b?

Most small models don't support tool calling. This one does, and it's only 2GB. Other options: mistral:7b, qwen2.5:7b.

## Notes

- Products API runs on port 3001
- MCP server spawns as a child process of the chatbot
- Chat history is maintained for follow-up questions

## Resources

- [MCP Docs](https://modelcontextprotocol.io/docs)
- [Ollama](https://ollama.com)

---

Built this to learn MCP. Feel free to use it.
