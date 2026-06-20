export type Intelbras8820iProtocol = "ssh" | "telnet";

export type Intelbras8820iGponOnu = { gpon: number; onu: number };

export type Intelbras8820iGponOnuStatus = {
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
  host: string;
  port: number;
  user: string;
  password: string;
  protocol: Intelbras8820iProtocol;
  timeout?: number;
};

export type Intelbras8820iOnuInventory = {
  gpon: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | "all";
  onu?: number;
};

export type Intelbras8820iGponPort = {
  gpon: number;
  temperatureC: number | null;
  voltageV: number | null;
  txBiasCurrentmA: number | null;
  txPowerdBm: number | null;
  rxPowerdBm: number | null;
  endOfLifeStatus: string;
};

export type Intelbras8820iFileShowItem = {
  filename: string;
  sizeKb: number;
  date: string;
};

export type Intelbras8820iFileShow = {
  files: Intelbras8820iFileShowItem[];
  freeSpaceKb: number;
};

export type Intelbras8820iOnuInventoryItem = {
  gpon: number;
  onu: number;
  serialNumber: string;
  vendorId: string;
  modelId: string;
  ontVersion: string;
  softwareVersion: string;
};

export type Intelbras8820iShelfMonitor = {
  uptime: string;
  temperatureSensors: { name: string; valueC: number }[];
  temperatureReading: string;
  fans: { name: string; status: string }[];
};
