export type IntelbrasG8Config = {
  ip: string;
  port: number;
  user: string;
  password: string;
};

export class IntelbrasG8 {
  private ip: string;
  private port: number;
  private user: string;
  private password: string;

  constructor(config: IntelbrasG8Config) {
    this.ip = config.ip;
    this.port = config.port;
    this.user = config.user;
    this.password = config.password;
  }

  connect() {
    console.log("Connecting...", this.ip, this.port, this.user, this.password);
    return true;
  }

  getWhitelist() {
    console.log("Getting whitelist...");
    return true;
  }
}
