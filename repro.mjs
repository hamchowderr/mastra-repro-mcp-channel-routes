import { Mastra } from '@mastra/core/mastra';
import { Agent } from '@mastra/core/agent';
import { MCPServer } from '@mastra/mcp';
import { createTelegramAdapter } from '@chat-adapter/telegram';

// Dummy values: the adapter only needs them to construct. Nothing is sent.
process.env.TELEGRAM_BOT_TOKEN ??= '123:dummy';
process.env.TELEGRAM_WEBHOOK_SECRET_TOKEN ??= 'dummy';
process.env.TELEGRAM_BOT_USERNAME ??= 'dummybot';

const makeAgent = () =>
  new Agent({
    id: 'orchestrator',
    name: 'orchestrator',
    instructions: 'test',
    description: 'test agent',
    model: 'openai/gpt-5-mini',
    channels: { adapters: { telegram: { adapter: createTelegramAdapter({ mode: 'webhook' }) } } },
  });

const makeMcp = agent =>
  new MCPServer({ id: 'mcp', name: 'mcp', version: '1.0.0', tools: {}, ...(agent ? { agents: { orchestrator: agent } } : {}) });

const routes = mastra => (mastra.getServer()?.apiRoutes ?? []).map(r => r.path);

// 1. mcpServers in the constructor, MCP server exposes the agent -> webhook route missing
{
  const agent = makeAgent();
  const mastra = new Mastra({ agents: { orchestrator: agent }, mcpServers: { mcp: makeMcp(agent) }, server: { port: 4111 } });
  console.log('1 mcpServers (exposes agent) in constructor:', routes(mastra));
}
// 2. same, but registered with addMCPServer() after the constructor -> route present
{
  const agent = makeAgent();
  const mastra = new Mastra({ agents: { orchestrator: agent }, server: { port: 4111 } });
  mastra.addMCPServer(makeMcp(agent), 'mcp');
  console.log('2 addMCPServer() after constructor        :', routes(mastra));
}
// 3. mcpServers in the constructor, MCP server does NOT expose the agent -> route present
{
  const agent = makeAgent();
  const mastra = new Mastra({ agents: { orchestrator: agent }, mcpServers: { mcp: makeMcp() }, server: { port: 4111 } });
  console.log('3 mcpServers (no agents) in constructor    :', routes(mastra));
}
// 4. no server config -> route present
{
  const agent = makeAgent();
  const mastra = new Mastra({ agents: { orchestrator: agent }, mcpServers: { mcp: makeMcp(agent) } });
  console.log('4 mcpServers, no server config            :', routes(mastra));
}
process.exit(0);
