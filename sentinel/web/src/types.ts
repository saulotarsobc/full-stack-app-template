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
  cpuPercent: number;
  memBytes: number;
  updatedAt?: string;
}
