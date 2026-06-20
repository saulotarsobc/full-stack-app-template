export interface ServiceView {
  id: string;
  name: string;
  image: string;
  stack?: string;
  mode: string;
  replicas: number | null;
  runningTasks: number;
  cpus: number;
  memoryMb: number;
  updatedAt?: string;
}

export interface ContainerStat {
  service: string;
  shortService: string;
  replica: number;
  label: string;
  containerId: string;
  cpuPercent: number;
  cpusLimit: number;
  memBytes: number;
  memLimitBytes: number;
}
