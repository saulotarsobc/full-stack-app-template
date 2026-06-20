import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ALGO = "aes-256-gcm";
const IV_BYTES = 12;
const TAG_BYTES = 16;

// Formato do ciphertext: base64(iv[12] + authTag[16] + encrypted)
export class Vault {
  private readonly key: Buffer;

  constructor(key?: string) {
    const raw = key ?? process.env["VAULT_KEY"];
    if (!raw) {
      throw new Error("VAULT_KEY não definida. Gere com: openssl rand -hex 32");
    }
    this.key = Buffer.from(raw, "hex");
    if (this.key.length !== 32) {
      throw new Error("VAULT_KEY inválida: deve ter 64 caracteres hexadecimais (32 bytes).");
    }
  }

  encrypt(plaintext: string): string {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGO, this.key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, encrypted]).toString("base64");
  }

  decrypt(ciphertext: string): string {
    const buf = Buffer.from(ciphertext, "base64");
    const iv = buf.subarray(0, IV_BYTES);
    const tag = buf.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
    const data = buf.subarray(IV_BYTES + TAG_BYTES);
    const decipher = createDecipheriv(ALGO, this.key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  }
}
