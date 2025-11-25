export enum SetupStep {
  PLANNING = 'PLANNING',
  SERVER_CONFIG = 'SERVER_CONFIG',
  SCRIPT_GENERATION = 'SCRIPT_GENERATION',
  CLIENT_CONFIG = 'CLIENT_CONFIG'
}

export type ViewMode = 'LANDING' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD' | 'USER_PORTAL';

export interface Peer {
  name: string;
  ip: string; // e.g., 10.0.0.2
  password?: string;
}

export interface UserConfig {
  name: string;
  config: string;
}

export interface VpsConfig {
  os: 'ubuntu' | 'debian' | 'centos';
  port: number;
  dns: string;
  peers: Peer[];
}

export interface GeneratedScript {
  script: string;
  explanation: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}