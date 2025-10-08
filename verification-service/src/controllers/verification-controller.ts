import os from "os";
import { type Request, type Response } from "express";
import { credentialIdFromJSON } from "../utils/crypto-helper.js";
import { FileStore } from "../utils/store.js";
const DATA_FILE = process.env.DATA_FILE || "../data/issued.json";
const WORKER_ID = process.env.WORKER_ID || os.hostname();

const store = new FileStore(DATA_FILE);

export async function verifyCredentials(req: Request, res: Response) {
  try {
    const body = req.body;
    if (!body || typeof body !== "object") {
      return res.status(400).json({ error: "expected JSON body" });
    }
    const id = credentialIdFromJSON(body);
    const rec = await store.get(id);
    if (!rec) {
      return res
        .status(404)
        .json({ valid: false, message: "credential not found" });
    }
    const verifiedAt = new Date().toISOString();
    // Return verification worker who handled request and the issued metadata
    return res.json({
      valid: true,
      credentialId: id,
      issuedAt: rec.issuedAt,
      issuedBy: rec.workerId,
      verifiedBy: WORKER_ID,
      verifiedAt,
    });
  } catch (err) {
    console.error("verify error:", err);
    res.status(500).json({ error: "internal server error" });
  }
}
