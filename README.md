# Repro: agent channel webhook route dropped when `mcpServers` exposes the agent

## Expected

`mastra.getServer().apiRoutes` contains `/api/agents/orchestrator/channels/telegram/webhook` for an agent with a Telegram channel adapter, whether the MCP server that exposes the agent is passed in the `Mastra` constructor or added later.

## Actual

When the MCP server is passed in `new Mastra({ mcpServers })`, lists the agent in its `agents`, and `server` is also passed, the webhook route is missing (case 1). The other three cases keep it.

## Steps

```bash
npm install
npm run repro
```

Output on @mastra/core 1.91.0, @mastra/mcp 2.13.2, @chat-adapter/telegram 4.49.0, Node 24.16.0, Windows 11:

```
1 mcpServers (exposes agent) in constructor: []
2 addMCPServer() after constructor        : [ '/api/agents/orchestrator/channels/telegram/webhook' ]
3 mcpServers (no agents) in constructor    : [ '/api/agents/orchestrator/channels/telegram/webhook' ]
4 mcpServers, no server config            : [ '/api/agents/orchestrator/channels/telegram/webhook' ]
```

No API keys are needed. The Telegram env vars are set to dummy values in the script; nothing is sent. It runs at construction time only: no server is started.
