import os from "os";
import { type Request, type Response } from "express";
import { credentialIdFromJSON } from "../utils/crypto-helper.js";
import { FileStore } from "../utils/store.js";

const DATA_FILE = process.env.DATA_FILE || "../data/issued.json";
const WORKER_ID = process.env.WORKER_ID || os.hostname();

const store = new FileStore(DATA_FILE);

export async function issueCredentials(req: Request, res: Response) {
  try {
    const body = req.body;
    if (!body || typeof body !== "object") {
      return res.status(400).json({ error: "expected JSON body" });
    }
    const id = credentialIdFromJSON(body);
    const r = await store.putIfAbsent(id, body, WORKER_ID);
    if (r.success) {
      return res.json({
        message: `credential issued by ${WORKER_ID}`,
        credentialId: id,
        issuedAt: r.issuedAt,
      });
    } else {
      return res.json({
        message: "credential already issued",
        credentialId: id,
        issuedAt: r.existing.issuedAt,
        existingWorker: r.existing.workerId,
      });
    }
  } catch (err) {
    console.error("issue error:", err);
    res.status(500).json({ error: "internal server error" });
  }
}
