# QuadFind — Campus Lost & Found Portal

A full-stack **MERN** (MongoDB, Express, React, Node.js) campus lost-and-found noticeboard where students can report lost or found items, search and filter live listings, toggle between ticket-card and ledger-table layouts, and remove resolved reports.

## Project Structure

```
FSD/
├── server/
│   ├── models/Report.js      # Mongoose schema & validation
│   ├── routes/reports.js     # GET / POST / DELETE REST routes
│   ├── server.js             # Express entry point & MongoDB connection
│   ├── seed.js               # Optional sample campus listings
│   ├── .env.example
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/       # Modular React UI components
│   │   ├── api.js            # Fetch helpers for /api/reports
│   │   ├── utils.js          # Formatting & date helpers
│   │   ├── App.jsx           # Portal state & layout
│   │   └── index.css         # Responsive editorial design system
│   ├── index.html
│   ├── vite.config.js        # Proxies /api to http://localhost:5000
│   └── package.json
└── package.json              # Root convenience scripts
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check API & MongoDB connection status |
| `GET` | `/api/reports` | List reports (`?search=`, `?type=Lost\|Found`, `?sort=newest\|dateDesc\|dateAsc\|nameAsc`) |
| `POST` | `/api/reports` | Create a new lost or found report |
| `DELETE` | `/api/reports/:id` | Delete a report by ID when returned or no longer needed |

### Sample Request (`POST /api/reports`)

```json
{
  "itemName": "Matte Black Hydro Flask",
  "description": "Has a mountain sticker near the bottom and a black straw lid.",
  "location": "Central Library, 2nd Floor",
  "date": "2026-12-19",
  "reportType": "Lost"
}
```

## Running Locally

### Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or update `server/.env`)

### 1. Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 2. Seed Sample Data (Optional)
```bash
npm run seed
```

### 3. Start Backend & Frontend
In two terminals:
```bash
npm run dev:server   # Runs Express API at http://localhost:5000
npm run dev:client   # Runs Vite React app at http://localhost:5173
```

> **Note (Windows PowerShell):** If script execution policy blocks `npm`, use `npm.cmd` instead.

### 4. Production Build Check
```bash
npm run build
```
