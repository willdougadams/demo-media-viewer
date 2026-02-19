# Media Catalog Platform

## Prerequisites

-   Ubuntu (or WSL)
-   node/npm
-   Docker

### Running the Backend

```bash
cd backend
npm install
npm run db:up # db:down to delete the DB and container
npm run dev
```

### Running the Frontend

```bash
cd ../frontend
npm install
npm run dev
```

The application will be available at `http://localhost:3000`.