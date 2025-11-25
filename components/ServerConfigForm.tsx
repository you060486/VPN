import React, { useState } from 'react';
import { VpsConfig, Peer } from '../types';

interface Props {
  config: VpsConfig;
  setConfig: React.Dispatch<React.SetStateAction<VpsConfig>>;
  onNext: () => void;
}

const ServerConfigForm: React.FC<Props> = ({ config, setConfig, onNext }) => {
  const [newPeerName, setNewPeerName] = useState('');

  const handleChange = (key: keyof VpsConfig, value: string | number) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const addPeer = () => {
    if (!newPeerName.trim()) return;
    const nextIpLastOctet = config.peers.length + 2; // Starts at .2, then .3, etc.
    const newPeer: Peer = {
      name: newPeerName.trim(),
      ip: `10.0.0.${nextIpLastOctet}`
    };
    setConfig(prev => ({ ...prev, peers: [...prev.peers, newPeer] }));
    setNewPeerName('');
  };

  const removePeer = (index: number) => {
    if (config.peers.length <= 1) return; // Keep at least one
    setConfig(prev => {
      const updated = [...prev.peers];
      updated.splice(index, 1);
      // Re-index IPs to keep them sequential strictly for tidiness
      return {
        ...prev,
        peers: updated.map((p, i) => ({ ...p, ip: `10.0.0.${i + 2}` }))
      };
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-slate-800/50 border border-slate-700 p-4 md:p-6 rounded-2xl">
        <h2 className="text-xl md:text-2xl font-bold text-white mb-2">Phase 2: Configuration & Users</h2>
        <p className="text-slate-400 mb-8 text-sm md:text-base">Define your server settings and create user accounts.</p>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          {/* OS Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Server OS</label>
            <select 
              value={config.os}
              onChange={(e) => handleChange('os', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-base text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="ubuntu">Ubuntu (20.04/22.04/24.04)</option>
              <option value="debian">Debian (10/11/12)</option>
              <option value="centos">CentOS / Fedora</option>
            </select>
          </div>

          {/* Port */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">VPN Port (UDP)</label>
            <input 
              type="number"
              value={config.port}
              onChange={(e) => handleChange('port', parseInt(e.target.value) || 51820)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-base text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>

        {/* User Management */}
        <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4 md:p-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            👥 User Management
            <span className="text-xs font-normal text-slate-500 bg-slate-800 px-2 py-1 rounded-full">
              {config.peers.length} Users
            </span>
          </h3>
          
          <div className="space-y-3 mb-6">
             {config.peers.map((peer, idx) => (
               <div key={idx} className="flex items-center justify-between bg-slate-800 p-3 rounded-lg border border-slate-700">
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                     {peer.name.charAt(0).toUpperCase()}
                   </div>
                   <div>
                     <p className="text-white font-medium">{peer.name}</p>
                     <p className="text-xs text-slate-500">{peer.ip}</p>
                   </div>
                 </div>
                 <button 
                   onClick={() => removePeer(idx)}
                   className="text-slate-500 hover:text-red-400 p-2 transition-colors"
                   disabled={config.peers.length <= 1}
                 >
                   ✕
                 </button>
               </div>
             ))}
          </div>

          <div className="flex gap-2">
            <input 
              type="text" 
              value={newPeerName}
              onChange={(e) => setNewPeerName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addPeer()}
              placeholder="Enter user name (e.g. Brother, Laptop)..."
              className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <button 
              onClick={addPeer}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors"
            >
              Add User
            </button>
          </div>
        </div>

        <div className="mt-8">
          <button 
            onClick={onNext}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition-all text-lg"
          >
            Generate Installer Script →
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServerConfigForm;
