import { VpsConfig } from './types';

export const INITIAL_VPS_CONFIG: VpsConfig = {
  os: 'ubuntu',
  port: 51820,
  dns: '1.1.1.1',
  peers: [
    { name: 'Admin', ip: '10.0.0.2', password: 'changeMe123' },
    { name: 'Phone', ip: '10.0.0.3', password: 'mobileUser!' }
  ]
};

export const STEPS = [
  { id: 'PLANNING', label: '1. Requirements' },
  { id: 'SERVER_CONFIG', label: '2. Users & Config' },
  { id: 'SCRIPT_GENERATION', label: '3. Install Server' },
  { id: 'CLIENT_CONFIG', label: '4. User Manager' }
];