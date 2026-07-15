# 💊 Pharmacy Inventory Assistant

An **MCP (Model Context Protocol) server** built with [NitroStack](https://nitrostack.dev) that turns a pharmacy's medicine inventory into a conversational assistant. Ask it what's in stock, look up a specific medicine, spot what needs reordering, find in-stock substitutes when something runs out, and reserve units — all in natural language, with rich visual **medicine cards** rendered as MCP widgets.

> Built for the **Moonpack** MCP challenge.

---

## ✨ What it does

The assistant connects a language model to a live MongoDB-backed medicine inventory. Every stock question is answered from the **authoritative database** (never hallucinated), and results are shown both as text and as an interactive card grid widget.

Example conversation:

> **User:** Do we have amoxicillin in stock?
> **Assistant:** *(calls `search-medicines`)* Yes — Amoxil 500mg, 120 units in stock, plus Augmentin 625mg (65 units). *(renders the medicine-list widget)*

> **User:** Panadol is out — what can I give instead?
> **Assistant:** *(calls `find-substitutes`)* Panadol 500mg is out of stock. In-stock alternatives sharing the same active ingredient (Paracetamol): Calpol Syrup (54 units), Paracetamol Forte 1g (38 units).

> **User:** Reserve 5 units of Amoxil 500mg.
> **Assistant:** *(calls `reserve-stock`)* Reserved 5 units of Amoxil 500mg. New stock level: 115.

---

## 🧰 Tools (MCP capabilities)

| Tool | What it does | Widget |
|------|--------------|--------|
| `search-medicines` | Authoritative search for availability & stock by name, active ingredient, therapeutic class, or symptom (e.g. "antibiotic", "fever"). | ✅ medicine-list |
| `get-medicine` | Fetch one medicine by its exact id (e.g. `med_amoxicillin`) — full details, stock, description. | ✅ medicine-list |
| `list-low-stock` | List everything below its reorder threshold or out of stock — i.e. what to reorder. | ✅ medicine-list |
| `find-substitutes` | Find in-stock alternatives sharing the same active ingredient, ranked by available stock. | ✅ medicine-list |
| `reserve-stock` | Reserve (decrement) a quantity of a medicine; warns when the remaining level falls below the reorder threshold. | ✅ medicine-list |

All tools render the **`medicine-list`** widget — a responsive card grid with medicine images, stock levels, price and low-stock badges.

---

## 🏗️ Architecture

```
src/
├── app.module.ts              # Root MCP app — wires StockModule + SubstituteModule
├── database/
│   ├── database.module.ts     # MongoDB / Mongoose connection module
│   ├── database.service.ts    # Connection lifecycle
│   ├── medicine.schema.ts     # Mongoose MedicineModel schema
│   ├── medicine.service.ts    # Query layer (search, getById, resolve, findSubstitutes, reserve, listLowStock)
│   └── seed.ts                # Standalone script — seeds 10 sample medicines
├── modules/
│   ├── stock/
│   │   ├── stock.module.ts
│   │   └── stock.tools.ts      # search-medicines, get-medicine, list-low-stock
│   └── substitute/
│       ├── substitute.module.ts
│       └── substitute.tools.ts # find-substitutes, reserve-stock
├── health/
│   └── system.health.ts       # Health check
└── widgets/
    └── app/
        └── medicine-list/
            └── page.tsx        # React widget — medicine card grid
```

**Data model** (`MedicineView`): `medicineId`, `name`, `activeIngredient`, `therapeuticClass`, `form`, `strength`, `stock`, `reorderThreshold`, `price`, `imageUrl`, `description`.

The seed ships 10 realistic medicines (antibiotics, NSAIDs, analgesics, antihistamine, antitussive) — including deliberately **out-of-stock** (Panadol) and **low-stock** (Nurofen, Benylin) items so the substitute and reorder flows are demonstrable.

---

## 🚀 Getting started

### Prerequisites

- **Node.js** ≥ 18
- A **MongoDB** database (local `mongod` or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Clone & install

```bash
git clone https://github.com/<your-user>/pharmacy-inventory-assistant.git
cd pharmacy-inventory-assistant

# Install server + widget dependencies
npm install
npm install --prefix src/widgets
```

> Tip: `npm run install:all` runs the NitroStack installer across both roots.

### 2. Configure environment

Copy the example env file and fill in your MongoDB connection string:

```bash
cp .env.example .env
```

Then edit `.env` and add:

```env
# Required — your MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/pharmacy

# NitroStack / MCP settings (defaults are fine)
NITRO_LOG_LEVEL=info
NITROSTACK_APP_MODE=openai
```

### 3. Seed the database

Populate the `medicines` collection with the 10 sample rows:

```bash
# Build first, then run the compiled seed script
npm run build
node dist/database/seed.js
```

You should see `Seeded 10 medicines into the "medicines" collection.`

### 4. Run the MCP server

```bash
npm run dev
```

This starts the NitroStack MCP server over **STDIO** (the default MCP transport). Connect it from any MCP client — NitroStack Studio, Claude Desktop, or your own gateway — and start asking about the inventory.

For a production/HTTP build:

```bash
npm run start   # builds then starts
```

---

## 🔌 Connecting an MCP client

Point your MCP client at the server command. A typical Claude Desktop / MCP config entry:

```json
{
  "mcpServers": {
    "pharmacy-inventory-assistant": {
      "command": "npm",
      "args": ["run", "start:prod"],
      "cwd": "/absolute/path/to/pharmacy-inventory-assistant",
      "env": {
        "MONGODB_URI": "mongodb://localhost:27017/pharmacy"
      }
    }
  }
}
```

Once connected, the five tools appear in the client's tool list and the `medicine-list` widget renders inline.

---

## 🧪 Available scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the MCP server in development (STDIO). |
| `npm run build` | Compile TypeScript to `dist/`. |
| `npm run start` | Build then start the server. |
| `npm run start:prod` | Start from a prebuilt `dist/`. |
| `npm run install:all` | Install dependencies in both roots (server + widgets). |
| `node dist/database/seed.js` | Seed the MongoDB `medicines` collection. |

---

## 🛠️ Tech stack

- **[NitroStack](https://nitrostack.dev)** — MCP framework (DI, decorators, widgets)
- **TypeScript** (NodeNext ESM)
- **MongoDB** + **Mongoose** — inventory persistence
- **Zod** — tool input validation
- **React** — MCP widget UI (`medicine-list` card grid)

---

## 📄 License

Private project — built for the Moonpack MCP challenge.
