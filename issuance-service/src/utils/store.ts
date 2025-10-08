import fs from "fs/promises";
import path from "path";

export type IssuedRecord = {
  credentialId: string;
  credentialJSON: any;
  issuedAt: string;
  workerId: string;
};

export class FileStore {
  private filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  private async creatDirIfNotExists() {
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });
  }

  private async loadAll(): Promise<Record<string, IssuedRecord>> {
    try {
      console.log("filePath:", this.filePath);
      const data = await fs.readFile(this.filePath, "utf8");
      return JSON.parse(data || "{}");
    } catch (e: any) {
      // if file doesn't exist, return empty store
      return {};
    }
  }

  private async writeAll(obj: Record<string, IssuedRecord>) {
    try {
      await this.creatDirIfNotExists();
      const tmp = `${this.filePath}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(obj, null, 2), "utf8");
      await fs.rename(tmp, this.filePath);
    } catch (error) {
      console.error(error);
    }
  }

  async get(id: string): Promise<IssuedRecord | null> {
    const all = await this.loadAll();
    return all[id] ?? null;
  }

  async putIfAbsent(
    id: string,
    json: any,
    workerId: string
  ): Promise<
    | { success: true; issuedAt: string }
    | { success: false; existing: IssuedRecord }
  > {
    const all = await this.loadAll();
    if (all[id]) {
      return { success: false, existing: all[id] };
    }
    const issuedAt = new Date().toISOString();
    const rec: IssuedRecord = {
      credentialId: id,
      credentialJSON: json,
      issuedAt,
      workerId,
    };
    all[id] = rec;
    await this.writeAll(all);
    return { success: true, issuedAt };
  }
}
