import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

import {
  getClientIdentifierFromRequest,
  getConfigResponse,
  processChatRequest,
} from "./lib/challenge";

dotenv.config({ path: ".env.local" });
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/api/config", (_req, res) => {
  res.json(getConfigResponse());
});

app.post("/api/chat", async (req, res) => {
  const result = await processChatRequest({
    message: req.body?.message,
    history: req.body?.history,
    clientId: getClientIdentifierFromRequest(req),
  });

  res.status(result.status).json(result.body);
});

const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();
