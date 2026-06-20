import { Client } from "ssh2";
import { Telnet } from "telnet-client";
import {
  Intelbras8820iConfig,
  Intelbras8820iFileShow,
  Intelbras8820iFileShowItem,
  Intelbras8820iGponOnu,
  Intelbras8820iGponOnuStatus,
  Intelbras8820iGponPort,
  Intelbras8820iOnuInventory,
  Intelbras8820iOnuInventoryItem,
  Intelbras8820iProtocol,
  Intelbras8820iShelfMonitor,
} from "./types";

export class Intelbras8820i {
  private host: string;
  private port: number;
  private user: string;
  private password: string;
  private protocol: Intelbras8820iProtocol;
  private sshClient: Client | null = null;
  private telnetClient: InstanceType<typeof Telnet> | null = null;
  private timeout: number;

  constructor(config: Intelbras8820iConfig) {
    this.host = config.host;
    this.port = config.port;
    this.user = config.user;
    this.password = config.password;
    this.protocol = config.protocol;
    this.timeout = config.timeout ?? 30000;
  }

  public async connect(): Promise<void> {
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
          host: this.host,
          port: this.port,
          username: this.user,
          password: this.password,
        });
    });
  }

  private async connectTelnet(): Promise<void> {
    const client = new Telnet();

    await client.connect({
      host: this.host,
      port: this.port,
      loginPrompt: /login:\s*$/,
      passwordPrompt: /Password:\s*$/,
      username: this.user,
      password: this.password,
      shellPrompt: /[$#>]\s*$/,
      timeout: this.timeout,
    });

    this.telnetClient = client;
  }

  public async disconnect(): Promise<void> {
    if (this.sshClient) {
      this.sshClient.end();
      this.sshClient = null;
    }
    if (this.telnetClient) {
      await this.telnetClient.end();
      this.telnetClient = null;
    }
  }

  public exec(command: string, execTimeout?: number): Promise<string> {
    if (this.protocol === "ssh") {
      return this.execSsh(command);
    } else {
      return this.execTelnet(command, execTimeout ?? this.timeout);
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

  private async execTelnet(command: string, execTimeout: number): Promise<string> {
    if (!this.telnetClient) throw new Error("Not connected");
    const result = await this.telnetClient.exec(command, { execTimeout });
    return result.trim();
  }

  // Get ONU status by GON and ONU
  public async getStatusByGponOnu(data: Intelbras8820iGponOnu): Promise<Intelbras8820iGponOnuStatus> {
    const raw = await this.exec(`onu status gpon ${data.gpon} onu ${data.onu} details`);
    return this.parseGponOnuStatus(raw);
  }

  // Parse dBm value from OLT output
  private parseDbm(value: string): number {
    return parseFloat(value.replace(/\s*dBm\s*/i, "")) || 0;
  }

  // Parse column ranges from OLT output
  private getColumnRanges(separatorLine: string): { start: number; end: number }[] {
    const ranges: { start: number; end: number }[] = [];
    const re = /={3,}/g;
    let match: RegExpExecArray | null;

    while ((match = re.exec(separatorLine)) !== null) {
      ranges.push({ start: match.index, end: match.index + match[0].length });
    }

    return ranges;
  }

  // Parse ONU status from OLT output
  private parseGponOnuStatus(raw: string): Intelbras8820iGponOnuStatus {
    const lines = raw.split("\n").map((l) => l.trimEnd());

    const sepIdx = lines.findIndex((l) => /^={3}/.test(l));
    if (sepIdx < 0) throw new Error("Could not find separator line in OLT output");

    const ranges = this.getColumnRanges(lines[sepIdx]);

    const dataLines = lines.slice(sepIdx + 1).filter((l) => l.trim() !== "");
    if (dataLines.length === 0) throw new Error("No ONU data in OLT output");

    const col = (line: string, idx: number) => line.slice(ranges[idx].start, ranges[idx].end).trim();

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

  // Running command: `onu show refresh`
  public async onuShowRefresh(): Promise<string> {
    return await this.exec("onu show refresh");
  }

  // Onu inventory
  public async getOnuInventory(data: Intelbras8820iOnuInventory): Promise<Intelbras8820iOnuInventoryItem[]> {
    if (!this.sshClient && !this.telnetClient) throw new Error("Not connected");

    let command = "onu inventory";

    if (data?.gpon !== undefined && data.gpon !== "all") {
      command += ` gpon ${data.gpon}`;
    }

    if (data?.onu !== undefined) {
      command += ` onu ${data.onu}`;
    }

    const raw = await this.exec(command);
    return this.parseOnuInventory(raw);
  }

  // Parse ONU inventory from OLT output
  // Each data line always starts with "gpon N onu N" so we use regex instead of fixed-width columns
  // (Model ID field can overflow its column width)
  private parseOnuInventory(raw: string): Intelbras8820iOnuInventoryItem[] {
    const lineRegex = /^gpon\s+(\d+)\s+onu\s+(\d+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*$/;

    return raw
      .split("\n")
      .map((line) => line.trim())
      .reduce<Intelbras8820iOnuInventoryItem[]>((acc, line) => {
        const match = lineRegex.exec(line);
        if (!match) return acc;

        acc.push({
          gpon: parseInt(match[1]),
          onu: parseInt(match[2]),
          serialNumber: match[3],
          vendorId: match[4],
          modelId: match[5],
          ontVersion: match[6],
          softwareVersion: match[7],
        });

        return acc;
      }, []);
  }

  public async getOltShowPort(): Promise<Intelbras8820iGponPort[]> {
    const raw = await this.exec("olt show port");
    return this.parseOltShowPort(raw);
  }

  private parseOltShowPort(raw: string): Intelbras8820iGponPort[] {
    const lines = raw.split("\n").map((l) => l.trimEnd());

    const sepIdx = lines.findIndex((l) => /^={3}/.test(l));
    if (sepIdx < 0) throw new Error("Could not find separator line in OLT output");

    const ranges = this.getColumnRanges(lines[sepIdx]);

    const col = (line: string, idx: number) => line.slice(ranges[idx].start, ranges[idx].end).trim();

    const parseOptional = (value: string, unit: string): number | null => {
      if (value === "--") return null;
      return parseFloat(value.replace(unit, "").trim()) || 0;
    };

    return lines
      .slice(sepIdx + 1)
      .filter((l) => /^\s*\d+/.test(l))
      .map((line) => ({
        gpon: parseInt(col(line, 0)),
        temperatureC: parseOptional(col(line, 1), "C"),
        voltageV: parseOptional(col(line, 2), "V"),
        txBiasCurrentmA: parseOptional(col(line, 3), "mA"),
        txPowerdBm: parseOptional(col(line, 4), "dBm"),
        rxPowerdBm: parseOptional(col(line, 5), "dBm"),
        endOfLifeStatus: col(line, 6),
      }));
  }

  public async getFileShow(): Promise<Intelbras8820iFileShow> {
    const raw = await this.exec("file show");
    return this.parseFileShow(raw);
  }

  private parseFileShow(raw: string): Intelbras8820iFileShow {
    const lines = raw.split("\n").map((l) => l.trimEnd());

    const sepIdx = lines.findIndex((l) => /^={3}/.test(l));
    if (sepIdx < 0) throw new Error("Could not find separator line in OLT output");

    const ranges = this.getColumnRanges(lines[sepIdx]);
    const col = (line: string, idx: number) => line.slice(ranges[idx].start, ranges[idx].end).trim();

    const files = lines
      .slice(sepIdx + 1)
      .filter((l) => /^\S/.test(l) && !l.startsWith("Free"))
      .map<Intelbras8820iFileShowItem>((line) => ({
        filename: col(line, 0),
        sizeKb: parseInt(col(line, 1)) || 0,
        date: col(line, 2),
      }));

    const freeSpaceLine = lines.find((l) => l.startsWith("Free space on disk"));
    const freeSpaceMatch = freeSpaceLine?.match(/:\s*(\d+)/);
    const freeSpaceKb = freeSpaceMatch ? parseInt(freeSpaceMatch[1]) : 0;

    return { files, freeSpaceKb };
  }

  public async getShelfMonitor(): Promise<Intelbras8820iShelfMonitor> {
    const raw = await this.exec("shelfctrl monitor");
    return this.parseShelfMonitor(raw);
  }

  private parseShelfMonitor(raw: string): Intelbras8820iShelfMonitor {
    const lines = raw.split("\n").map((l) => l.trimEnd());

    const parseKeyValue = (line: string): [string, string] => {
      const match = line.match(/^(.+?)\s{2,}(.+)$/);
      return match ? [match[1].trim(), match[2].trim()] : [line.trim(), ""];
    };

    const sectionLines = (header: RegExp): string[] => {
      const idx = lines.findIndex((l) => header.test(l));
      if (idx < 0) return [];
      const sepIdx = lines.findIndex((l, i) => i > idx && /^-{3,}/.test(l));
      if (sepIdx < 0) return [];
      const end = lines.findIndex((l, i) => i > sepIdx && l.trim() === "");
      return lines.slice(sepIdx + 1, end < 0 ? undefined : end).filter((l) => l.trim() !== "");
    };

    const shelfLines = sectionLines(/Shelf/);
    const uptimeLine = shelfLines.find((l) => /Uptime/i.test(l)) ?? "";
    const uptime = parseKeyValue(uptimeLine)[1];

    const tempLines = sectionLines(/Temperature Sensor/);
    const temperatureSensors = tempLines
      .filter((l) => /^Sensor\s+\d+/i.test(l.trim()))
      .map((l) => {
        const [name, raw] = parseKeyValue(l);
        return { name, valueC: parseFloat(raw) || 0 };
      });
    const tempReadingLine = tempLines.find((l) => /Temperature reading/i.test(l)) ?? "";
    const temperatureReading = parseKeyValue(tempReadingLine)[1];

    const fanLines = sectionLines(/Fans/);
    const fans = fanLines.map((l) => {
      const [name, status] = parseKeyValue(l);
      return { name, status };
    });

    return { uptime, temperatureSensors, temperatureReading, fans };
  }
}
