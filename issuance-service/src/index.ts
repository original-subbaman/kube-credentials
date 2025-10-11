import express from "express";
import cors from "cors";
import os from "os";
import { issueCredentials } from "./controller/issuance-controller.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT || 3000);
const WORKER_ID = process.env.WORKER_ID || os.hostname();

app.get("/health", (_req, res) =>
  res.json({ status: "ok", worker: WORKER_ID })
);

app.post("/issue", issueCredentials);

app.listen(PORT, () => {
  console.log(`Issuance service listening on ${PORT} (worker=${WORKER_ID})`);
});
