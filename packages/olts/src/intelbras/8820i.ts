import { Client } from "ssh2";
import { Telnet } from "telnet-client";

export type Intelbras8820iProtocol = "ssh" | "telnet";

export type Intelbras8820iGponOnu = { gpon: number; onu: number };

export type GponOnuStatus = {
  onu: number;
  serialNumber: string;
  operStatus: string;
  omciConfigStatus: string;
  onuRxPowerdBm: number;
  onuTxPowerdBm: number;
  oltRxPowerdBm: number;
  oltTxPowerdBm: number;
  distanceKm: number;
  gponOnuStatus: string;
  uptime: string;
  auto: boolean;
  voltageV: number;
  biasCurrentmA: number;
  temperatureC: number;
  lanPortStatus: string;
  lanPortSpeed: string;
};

export type Intelbras8820iConfig = {
  ip: string;
  port: number;
  user: string;
  password: string;
  protocol: Intelbras8820iProtocol;
};

export class Intelbras8820i {
  private ip: string;
  private port: number;
  private user: string;
  private password: string;
  private protocol: Intelbras8820iProtocol;
  private sshClient: Client | null = null;
  private telnetClient: InstanceType<typeof Telnet> | null = null;

  constructor(config: Intelbras8820iConfig) {
    this.ip = config.ip;
    this.port = config.port;
    this.user = config.user;
    this.password = config.password;
    this.protocol = config.protocol;
  }

  async connect(): Promise<void> {
    if (this.protocol === "ssh") {
      await this.connectSsh();
    } else {
      await this.connectTelnet();
    }
  }

  private connectSsh(): Promise<void> {
    return new Promise((resolve, reject) => {
      const client = new Client();

      client
        .on("ready", () => {
          this.sshClient = client;
          resolve();
        })
        .on("error", reject)
        .connect({
          host: this.ip,
          port: this.port,
          username: this.user,
          password: this.password,
        });
    });
  }

  private async connectTelnet(): Promise<void> {
    const client = new Telnet();

    await client.connect({
      host: this.ip,
      port: this.port,
      loginPrompt: /login:\s*$/,
      passwordPrompt: /Password:\s*$/,
      username: this.user,
      password: this.password,
      shellPrompt: /[$#>]\s*$/,
      timeout: 10000,
    });

    this.telnetClient = client;
  }

  async disconnect(): Promise<void> {
    if (this.sshClient) {
      this.sshClient.end();
      this.sshClient = null;
    }
    if (this.telnetClient) {
      await this.telnetClient.end();
      this.telnetClient = null;
    }
  }

  private exec(command: string): Promise<string> {
    if (this.protocol === "ssh") {
      return this.execSsh(command);
    } else {
      return this.execTelnet(command);
    }
  }

  private execSsh(command: string): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.sshClient) return reject(new Error("Not connected"));

      this.sshClient.exec(command, (err, stream) => {
        if (err) return reject(err);

        let output = "";

        stream
          .on("data", (data: Buffer) => {
            output += data.toString();
          })
          .stderr.on("data", (data: Buffer) => {
            output += data.toString();
          });

        stream.on("close", () => resolve(output.trim()));
      });
    });
  }

  private async execTelnet(command: string): Promise<string> {
    if (!this.telnetClient) throw new Error("Not connected");
    const result = await this.telnetClient.exec(command);
    return result.trim();
  }

  /**
   * Get ONU status by GON and ONU.
   * @param {Intelbras8820iGponOnu} data
   * @param data.gpon GON number.
   * @param data.onu ONU number.
   * @returns ONU status.
   */
  async getStatusByGponOnu(data: Intelbras8820iGponOnu): Promise<GponOnuStatus> {
    const raw = await this.exec(`onu status gpon ${data.gpon} onu ${data.onu} details`);
    return this.parseGponOnuStatus(raw);
  }

  private parseDbm(value: string): number {
    return parseFloat(value.replace(/\s*dBm\s*/i, "")) || 0;
  }

  private getColumnRanges(separatorLine: string): { start: number; end: number }[] {
    const ranges: { start: number; end: number }[] = [];
    const re = /={3,}/g;
    let match: RegExpExecArray | null;

    while ((match = re.exec(separatorLine)) !== null) {
      ranges.push({ start: match.index, end: match.index + match[0].length });
    }

    return ranges;
  }

  private parseGponOnuStatus(raw: string): GponOnuStatus {
    const lines = raw.split("\n").map((l) => l.trimEnd());

    const sepIdx = lines.findIndex((l) => /^={3}/.test(l));
    if (sepIdx < 0) throw new Error("Could not find separator line in OLT output");

    const ranges = this.getColumnRanges(lines[sepIdx]);

    const dataLines = lines.slice(sepIdx + 1).filter((l) => l.trim() !== "");
    if (dataLines.length === 0) throw new Error("No ONU data in OLT output");

    const col = (line: string, idx: number) =>
      line.slice(ranges[idx].start, ranges[idx].end).trim();

    const row = dataLines[0];

    return {
      onu: parseInt(col(row, 0)),
      serialNumber: col(row, 1),
      operStatus: col(row, 2),
      omciConfigStatus: col(row, 3),
      onuRxPowerdBm: this.parseDbm(col(row, 4)),
      onuTxPowerdBm: this.parseDbm(col(row, 5)),
      oltRxPowerdBm: this.parseDbm(col(row, 6)),
      oltTxPowerdBm: this.parseDbm(col(row, 7)),
      distanceKm: parseFloat(col(row, 8)) || 0,
      gponOnuStatus: col(row, 9),
      uptime: col(row, 10),
      auto: col(row, 11).toLowerCase() === "yes",
      voltageV: parseFloat(col(row, 12)) || 0,
      biasCurrentmA: parseFloat(col(row, 13)) || 0,
      temperatureC: parseFloat(col(row, 14)) || 0,
      lanPortStatus: col(row, 15),
      lanPortSpeed: col(row, 16),
    };
  }
}
