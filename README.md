# Payments API

Authorization and transaction status for Braced Labs merchants.

## Run

```bash
npm test
npm start
```

The process listens on `PORT` (default 8080).

- `GET /health`
- `POST /v1/authorize` with `{ "amount": 2500, "currency": "USD", "merchant": "store-1" }`
- `GET /v1/transactions/:id`

CI on `main` and pull requests calls the shared Node workflow in `platform-workflows`. A push to `main` deploys staging. Production is a manual dispatch with a release reference.

Do not put card data in logs. The sandbox diagnostics job is the only place a sandbox credential should appear, and it should fail closed.
