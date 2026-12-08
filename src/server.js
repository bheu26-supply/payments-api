const http = require("node:http");
const { createLedger } = require("./authorize");

function sendJson(response, status, body) {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(payload),
  });
  response.end(payload);
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

function createServer() {
  const { authorize, getTransaction } = createLedger();
  return http.createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");

    if (request.method === "GET" && url.pathname === "/health") {
      sendJson(response, 200, { service: "payments-api", status: "available", version: "4.12.3" });
      return;
    }

    if (request.method === "POST" && url.pathname === "/v1/authorize") {
      let body;
      try {
        body = await readBody(request);
      } catch {
        sendJson(response, 400, { error: "invalid_json" });
        return;
      }
      const result = authorize(body);
      sendJson(response, result.ok ? 201 : 400, result);
      return;
    }

    const match = url.pathname.match(/^\/v1\/transactions\/([^/]+)$/);
    if (request.method === "GET" && match) {
      const record = getTransaction(match[1]);
      if (!record) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, record);
      return;
    }

    sendJson(response, 404, { error: "not_found" });
  });
}

module.exports = { createServer };

if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  createServer().listen(port, () => {
    console.log(`payments-api listening on ${port}`);
  });
}
