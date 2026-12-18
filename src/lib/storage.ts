import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface ImageStorageAdapter {
  save(filename: string, data: Buffer): Promise<void>;
  read(filename: string): Promise<Buffer>;
}

/** Replace this adapter with a Cloudinary or object-storage implementation when deploying to ephemeral hosts. */
export const imageStorage: ImageStorageAdapter = {
  async save(filename, data) {
    const directory = path.resolve(
      process.cwd(),
      process.env.UPLOAD_DIR || "data/uploads",
    );
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), data, { flag: "wx" });
  },
  async read(filename) {
    const directory = path.resolve(
      process.cwd(),
      process.env.UPLOAD_DIR || "data/uploads",
    );
    return readFile(path.join(directory, filename));
  },
};
