/**
 * LLM-Powered E-Commerce Chatbot
 * 
 * This chatbot uses Ollama (phi3 model) to understand user queries and
 * connects to the MCP Server to fetch product information.
 * 
 * ARCHITECTURE FLOW:
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │                                                                         │
 * │  1. User asks: "Show me phones under ₹70000"                           │
 * │       │                                                                 │
 * │       ▼                                                                 │
 * │  2. Ollama LLM analyzes the query                                      │
 * │       │                                                                 │
 * │       ▼                                                                 │
 * │  3. LLM decides to call: filter_products_by_price(maxPrice=70000,      │
 * │                          category="Electronics")                        │
 * │       │                                                                 │
 * │       ▼                                                                 │
 * │  4. MCP Server receives the tool call                                  │
 * │       │                                                                 │
 * │       ▼                                                                 │
 * │  5. MCP Server calls Products API                                      │
 * │       │                                                                 │
 * │       ▼                                                                 │
 * │  6. Products API returns matching products                             │
 * │       │                                                                 │
 * │       ▼                                                                 │
 * │  7. MCP Server formats and returns result                              │
 * │       │                                                                 │
 * │       ▼                                                                 │
 * │  8. LLM crafts a natural language response                             │
 * │       │                                                                 │
 * │       ▼                                                                 │
 * │  9. User sees: "Here are 3 phones under ₹70,000: ..."                  │
 * │                                                                         │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { Ollama } from 'ollama';
import * as readline from 'readline';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Configuration
const OLLAMA_MODEL = 'llama3.2:3b';
const MCP_SERVER_PATH = path.resolve(__dirname, '../../mcp-server/src/index.js');

// Initialize Ollama client
const ollama = new Ollama();

// MCP Client instance
let mcpClient = null;
let availableTools = [];

/**
 * Initialize the MCP Client and connect to the MCP Server
 */
async function initializeMCPClient() {
    console.log('🔌 Connecting to MCP Server...');

    mcpClient = new Client({
        name: 'ecommerce-chatbot',
        version: '1.0.0',
    }, {
        capabilities: {},
    });

    // Spawn the MCP server as a child process
    const transport = new StdioClientTransport({
        command: 'node',
        args: [MCP_SERVER_PATH],
    });

    await mcpClient.connect(transport);

    // Get available tools from MCP server
    const toolsResponse = await mcpClient.listTools();
    availableTools = toolsResponse.tools;

    console.log(`✅ Connected! Available tools: ${availableTools.map(t => t.name).join(', ')}\n`);
}

/**
 * Convert MCP tools to Ollama format
 */
function getOllamaTools() {
    return availableTools.map(tool => ({
        type: 'function',
        function: {
            name: tool.name,
            description: tool.description,
            parameters: tool.inputSchema,
        },
    }));
}

/**
 * Execute an MCP tool call
 */
async function executeMCPTool(toolName, args) {
    console.log(`\n🔧 Calling MCP tool: ${toolName}`);
    console.log(`   Arguments: ${JSON.stringify(args)}`);

    const result = await mcpClient.callTool({
        name: toolName,
        arguments: args,
    });

    return result.content[0].text;
}

/**
 * Process user message through Ollama with MCP tools
 */
async function processUserMessage(userMessage, chatHistory) {
    // Build messages array for Ollama
    const messages = [
        {
            role: 'system',
            content: `You are a helpful e-commerce assistant for a product store. 
You help users find products, check prices, and get product information.
You have access to tools that can query the product database.
Always be helpful and provide clear, formatted responses.
When showing products, highlight key details like name, price, and availability.
Use the available tools to get real data - never make up product information.
Format prices in Indian Rupees (₹) with proper formatting.`,
        },
        ...chatHistory,
        {
            role: 'user',
            content: userMessage,
        },
    ];

    // First call to Ollama - may result in tool calls
    console.log('\n🤔 Thinking...');

    let response = await ollama.chat({
        model: OLLAMA_MODEL,
        messages: messages,
        tools: getOllamaTools(),
    });

    // Process tool calls if any
    while (response.message.tool_calls && response.message.tool_calls.length > 0) {
        // Add assistant's response with tool calls to history
        messages.push(response.message);

        // Execute each tool call
        for (const toolCall of response.message.tool_calls) {
            const toolName = toolCall.function.name;
            const toolArgs = toolCall.function.arguments;

            try {
                const toolResult = await executeMCPTool(toolName, toolArgs);

                // Add tool result to messages
                messages.push({
                    role: 'tool',
                    content: toolResult,
                });

                console.log(`   ✅ Tool result received (${toolResult.length} chars)`);
            } catch (error) {
                console.log(`   ❌ Tool error: ${error.message}`);
                messages.push({
                    role: 'tool',
                    content: `Error: ${error.message}`,
                });
            }
        }

        // Call Ollama again with tool results
        response = await ollama.chat({
            model: OLLAMA_MODEL,
            messages: messages,
            tools: getOllamaTools(),
        });
    }

    return response.message.content;
}

/**
 * Main chat loop
 */
async function startChat() {
    const chatHistory = [];

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║   🛒 E-Commerce Chatbot                                          ║
║                                                                  ║
║   I can help you:                                                ║
║   • Browse products by category                                  ║
║   • Search for specific products                                 ║
║   • Find products in your budget                                 ║
║   • Check product availability and stock                         ║
║   • Get detailed product information                             ║
║                                                                  ║
║   Type 'exit' or 'quit' to end the conversation                  ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
`);

    const askQuestion = () => {
        rl.question('\n👤 You: ', async (userInput) => {
            const trimmedInput = userInput.trim();

            if (!trimmedInput) {
                askQuestion();
                return;
            }

            if (['exit', 'quit', 'bye', 'q'].includes(trimmedInput.toLowerCase())) {
                console.log('\n👋 Goodbye! Happy shopping!\n');
                await mcpClient.close();
                rl.close();
                process.exit(0);
            }

            try {
                const response = await processUserMessage(trimmedInput, chatHistory);

                // Update chat history
                chatHistory.push({ role: 'user', content: trimmedInput });
                chatHistory.push({ role: 'assistant', content: response });

                // Keep history manageable (last 10 exchanges)
                while (chatHistory.length > 20) {
                    chatHistory.shift();
                }

                console.log(`\n🤖 Assistant: ${response}`);
            } catch (error) {
                console.error(`\n❌ Error: ${error.message}`);
            }

            askQuestion();
        });
    };

    askQuestion();
}

/**
 * Main entry point
 */
async function main() {
    console.log(`
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│   🚀 Starting E-Commerce Chatbot with MCP                        │
│                                                                  │
│   Architecture:                                                  │
│   ┌─────────┐    ┌────────────┐    ┌──────────────┐             │
│   │ Chatbot │───▶│ MCP Server │───▶│ Products API │             │
│   │ (Ollama)│◀───│ (Tools)    │◀───│ (Express)    │             │
│   └─────────┘    └────────────┘    └──────────────┘             │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
`);

    try {
        // Check if Ollama is running
        console.log('🔍 Checking Ollama connection...');
        const models = await ollama.list();
        const hasModel = models.models.some(m => m.name.includes(OLLAMA_MODEL));

        if (!hasModel) {
            console.log(`⚠️  Model '${OLLAMA_MODEL}' not found. Please run: ollama pull ${OLLAMA_MODEL}`);
            process.exit(1);
        }
        console.log(`✅ Ollama connected with model: ${OLLAMA_MODEL}`);

        // Initialize MCP client
        await initializeMCPClient();

        // Start chat interface
        await startChat();
    } catch (error) {
        console.error('❌ Startup error:', error.message);
        console.error('\nMake sure:');
        console.error('  1. Ollama is running (ollama serve)');
        console.error('  2. Products API is running on port 3001');
        console.error(`  3. ${OLLAMA_MODEL} model is installed (ollama pull ${OLLAMA_MODEL})`);
        process.exit(1);
    }
}

main();
