# M‑Dave Wallet

## Overview

A full‑stack Web3 wallet application consisting of:

- **Client** – a modern Vite + React front‑end that provides a sleek UI for creating, importing, and managing Ethereum‑compatible wallets. It supports hardware wallet integration, QR‑code scanning, and connects to the backend via a REST API.
- **Server** – a Node.js/Express backend that handles authentication (JWT), encrypted private‑key storage (bcrypt), interaction with an MySQL database, and proxies blockchain calls using `web3.js`.
## Features

- **Create new wallets** with a generated mnemonic.
- **Import existing wallets** via mnemonic, private key, or JSON keystore.
- **Hardware wallet support** (Ledger, Trezor) for secure signing.
- **QR code scanning** for quick address import.
- **View balances** of ETH and ERC‑20 tokens.
- **Send transactions** with customizable gas fees.
- **Token management**: add, hide, and rename tokens.
- **Multi‑network support** (Ethereum mainnet, testnets, custom RPC).
- **Secure authentication** using JWT and bcrypt‑encrypted private keys.
- **Encrypted storage** of sensitive data in MySQL.
- **Web3 integration** via `web3.js` for contract interactions.
- **RESTful API** with Swagger documentation.
- **Docker & CI/CD ready** for simple deployment.

The repository is structured to allow easy local development, testing, and deployment to any cloud platform.

---

## Repository Structure

```
M3/
├─ client/                 # Vite‑React front‑end
│   ├─ public/            # Static assets (index.html, favicon, etc.)
│   ├─ src/                # React source files
│   │   ├─ assets/          # Images, fonts, icons
│   │   ├─ components/      # UI components
│   │   ├─ hooks/          # Custom React hooks
│   │   ├─ pages/          # Page‑level components
│   │   ├─ routes/         # React‑Router configuration
│   │   ├─ App.jsx          # Root component
│   │   └─ main.jsx         # Entry point mounting App
│   ├─ index.html          # HTML template
│   └─ README.md           # Front‑end specific docs
├─ server/                 # Express backend
│   ├─ src/                # Server entry point and core modules
│   │   ├─ index.js          # Main server file
│   │   └─ config.js          # Configuration loader
│   ├─ controllers/        # Request handlers (auth, wallet, etc.)
│   ├─ routes/             # API route definitions
│   ├─ middleware/         # Auth, error handling, CORS, etc.
│   ├─ utils/              # Helper utilities (db, crypto, web3)
│   └─ package.json        # Backend dependencies
├─ .env                    # Environment variables (example provided)
├─ database_schema.sql     # MySQL schema for users & wallets
├─ setup-db.js             # Script to initialise the DB
├─ QUICKSTART.md          # Quick start guide (optional)
├─ README.md               # Top‑level project README (this file)
└─ LICENSE                # MIT License
```

---

## Prerequisites

- **Node.js** ≥ 18 (for both client and server)
- **npm** (comes with Node) or **yarn**
- **MySQL** server (local or remote)
- **Git** (to clone the repo)

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository‑url>
cd M3
```

### 2. Set up the environment variables

Create a `.env` file in the project root (copy from `.env.example` if present):

```dotenv
# Server configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_DATABASE=m_dave_wallet
JWT_SECRET=your_jwt_secret
PORT=3000

# Optional: Web3 provider (Infura, Alchemy, etc.)
WEB3_PROVIDER_URL=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
```

### 3. Initialise the database

```bash
npm install -g mysql2   # if you don’t have the mysql2 CLI
node setup-db.js        # creates tables defined in database_schema.sql
```

### 4. Install and run the **backend**

```bash
cd server
npm ci               # installs exact lock‑file versions
npm run dev           # starts the Express API on http://localhost:3000
```

You should see `Server listening on port 3000` in the console.

### 5. Install and run the **frontend**

```bash
cd ../client
npm ci
npm run dev         # Vite dev server, usually http://localhost:5173
```

Visit the URL printed by Vite. The UI will communicate with the backend you started in the previous step.

---

## Development Workflow

1. **Feature branches** – create a new branch for each feature or bug fix:
   ```bash
   git checkout -b feature/awesome‑thing
   ```
2. **Commit style** – use conventional‑commits (e.g., `feat: add QR login`, `fix: correct JWT expiry`).
3. **Run tests** – (if tests are added) execute `npm test` in the respective sub‑project.
4. **Linting** – both client and server enforce ESLint/Prettier. Run `npm run lint` to check.
5. **Push** – after review, push your branch and open a Pull Request.

---

## Deployment

The application can be containerised using Docker (Dockerfile examples are available in both `client/` and `server/`). Typical steps:

```bash
# Build images
docker build -t m-dave-wallet-client ./client
docker build -t m-dave-wallet-server ./server

# Run containers (ensure MySQL is reachable)
docker run -d -p 3000:3000 --env-file .env m-dave-wallet-server
docker run -d -p 5173:5173 m-dave-wallet-client
```

Alternatively, deploy the backend to any Node‑compatible PaaS (Heroku, Vercel, Railway) and the static client to a CDN or Netlify.

---

## Contributing

We welcome contributions! Please read our `CONTRIBUTING.md` (if present) for guidelines on:
- Reporting bugs
- Suggesting enhancements
- Submitting pull requests

All contributors must sign the Contributor License Agreement (CLA).

---

## License

This project is licensed under the **MIT License** – see the [LICENSE](LICENSE) file for details.

---

## Contact

- **Maintainer**: Your Name (<your.email@example.com>)
- **Discord**: https://discord.gg/your‑project‑community
- **GitHub Issues**: https://github.com/your‑org/m‑dave‑wallet/issues

Happy coding! 🎉
