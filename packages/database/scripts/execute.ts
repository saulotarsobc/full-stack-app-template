import { execSync, ExecSyncOptionsWithBufferEncoding } from "child_process";

export const execute = (command: string, options: ExecSyncOptionsWithBufferEncoding = {}): Promise<string> =>
  new Promise((resolve, reject) => {
    try {
      const result = execSync(command, options);
      resolve(Buffer.from(result).toString("utf8"));
    } catch (error) {
      reject(error instanceof Error ? error : new Error(String(error)));
    }
  });
