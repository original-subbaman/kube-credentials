import express from "express";
import cors from "cors";
import os from "os";
import { verifyCredentials } from "./controllers/verification-controller.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT || 3000);
const WORKER_ID = process.env.WORKER_ID || os.hostname();

app.get("/health", (_req, res) =>
  res.json({ status: "ok", worker: WORKER_ID })
);

app.post("/verify", verifyCredentials);

app.listen(PORT, () => {
  console.log(
    `Verification service listening on ${PORT} (worker=${WORKER_ID})`
  );
});
