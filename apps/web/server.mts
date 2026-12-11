import { createServer, type IncomingMessage } from "node:http";
import next from "next";

const port = Number(process.env.PORT ?? 3000);
const app = next({ dev: false });
const handle = app.getRequestHandler();

function appendClientAddress(request: IncomingMessage): void {
  const client = request.socket.remoteAddress;
  if (!client) {
    return;
  }
  const forwarded = request.headers["x-forwarded-for"];
  const chain = Array.isArray(forwarded) ? forwarded.join(", ") : forwarded;
  request.headers["x-forwarded-for"] = chain ? `${chain}, ${client}` : client;
}

await app.prepare();

createServer((request, response) => {
  appendClientAddress(request);
  void handle(request, response);
}).listen(port, () => {
  console.log(`> EventHub web listening on port ${port}`);
});
