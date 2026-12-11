// Remote MCP endpoint (Streamable HTTP, stateless). Each teacher gets a private URL: /mcp/<their key>
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { buildServer } from "@/lib/mcp";
import { teacherByKey } from "@/lib/quiz";
import { baseUrlFrom } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Expose-Headers": "mcp-session-id, mcp-protocol-version",
};

async function handle(req: Request, ctx: { params: Promise<{ key: string }> }) {
  const { key } = await ctx.params;
  const teacher = await teacherByKey(key);
  if (!teacher) {
    return Response.json(
      { jsonrpc: "2.0", error: { code: -32001, message: "Unknown QuizDesk key. Copy your MCP link from the dashboard." }, id: null },
      { status: 404, headers: CORS }
    );
  }
  if (req.method === "GET" || req.method === "DELETE") {
    // Stateless server: no standalone SSE stream or sessions to close.
    return new Response(null, { status: 405, headers: { ...CORS, Allow: "POST" } });
  }
  const server = buildServer(teacher, baseUrlFrom(req));
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  const res = await transport.handleRequest(req);
  const out = new Response(res.body, { status: res.status, headers: res.headers });
  for (const [k, v] of Object.entries(CORS)) out.headers.set(k, v);
  return out;
}

export const POST = handle;
export const GET = handle;
export const DELETE = handle;
export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
