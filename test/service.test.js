const assert = require("node:assert/strict");
const test = require("node:test");
const { createServer } = require("../src/server");

async function withServer(run) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  try {
    await run(port);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
}

test("GET /health reports the payments API", async () => {
  await withServer(async (port) => {
    const response = await fetch(`http://127.0.0.1:${port}/health`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.service, "payments-api");
    assert.equal(body.status, "available");
  });
});

test("POST /v1/authorize then GET the transaction", async () => {
  await withServer(async (port) => {
    const created = await fetch(`http://127.0.0.1:${port}/v1/authorize`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ amount: 2500, currency: "USD", merchant: "store-1" }),
    });
    const payload = await created.json();
    assert.equal(created.status, 201);
    assert.equal(payload.ok, true);
    assert.equal(payload.transaction.status, "authorized");

    const fetched = await fetch(`http://127.0.0.1:${port}/v1/transactions/${payload.transaction.id}`);
    const record = await fetched.json();
    assert.equal(fetched.status, 200);
    assert.equal(record.amount, 2500);
  });
});

test("POST /v1/authorize rejects a zero amount", async () => {
  await withServer(async (port) => {
    const response = await fetch(`http://127.0.0.1:${port}/v1/authorize`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ amount: 0 }),
    });
    assert.equal(response.status, 400);
  });
});
