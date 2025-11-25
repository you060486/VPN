import React, { useState } from 'react';
import QRCode from 'react-qr-code';
import { UserConfig, VpsConfig, Peer, SetupStep } from '../types';

interface Props {
  vpsConfig: VpsConfig;
  setConfig: React.Dispatch<React.SetStateAction<VpsConfig>>;
  parsedUsers: UserConfig[];
  setParsedUsers: (users: UserConfig[]) => void;
  onGoToScript: () => void;
}

const ClientSetup: React.FC<Props> = ({ vpsConfig, setConfig, parsedUsers, setParsedUsers, onGoToScript }) => {
  const [serverOutput, setServerOutput] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [modalUser, setModalUser] = useState<{name: string, config: string | null, isPending: boolean} | null>(null);
  const [newUserName, setNewUserName] = useState('');
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Combine the defined peers from config with the parsed keys
  const displayUsers = vpsConfig.peers.map(peer => {
    const found = parsedUsers.find(u => u.name === peer.name);
    return {
      name: peer.name,
      config: found ? found.config : null, // null means we are waiting for the script run
      isPending: !found
    };
  });

  const parseOutput = (input: string) => {
    setServerOutput(input);
    setError(null);
    try {
      const startMarker = "---VPN-JSON-START---";
      const endMarker = "---VPN-JSON-END---";
      
      const startIndex = input.indexOf(startMarker);
      const endIndex = input.indexOf(endMarker);

      let data;
      if (startIndex !== -1 && endIndex !== -1) {
        const jsonStr = input.substring(startIndex + startMarker.length, endIndex).trim();
        data = JSON.parse(jsonStr);
      } else {
        data = JSON.parse(input);
      }

      if (data.users && Array.isArray(data.users)) {
        setParsedUsers(data.users);
        setShowImport(false);
        setServerOutput('');
        return;
      }
      if (input.length > 50) setError("Invalid data. Ensure you copied the FULL script output.");
    } catch (e) {
      if (input.length > 20) setError("Parsing error...");
    }
  };

  const handleAddUser = () => {
    if (!newUserName.trim()) return;
    const nextIpLastOctet = vpsConfig.peers.length + 2;
    const newPeer: Peer = {
      name: newUserName.trim(),
      ip: `10.0.0.${nextIpLastOctet}`
    };
    setConfig(prev => ({ ...prev, peers: [...prev.peers, newPeer] }));
    
    // Immediately open the modal for this new user
    setModalUser({ name: newPeer.name, config: null, isPending: true });
    
    setNewUserName('');
    setIsAddingUser(false);
  };

  const handleDeleteUser = (name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
        setConfig(prev => ({
            ...prev,
            peers: prev.peers.filter(p => p.name !== name)
        }));
        setModalUser(null);
    }
  };

  const getInviteText = (user: {name: string, config: string | null}) => {
    if (!user.config) return "";
    return `🚀 VPN Access Invite\n\n1. Go to: vpn.aic0.ru\n2. Click "Login to VPN"\n3. Enter Username: ${user.name}\n4. Enter Access Key:\n${user.config}`;
  };

  const copyInvite = () => {
    if (modalUser && modalUser.config) {
        navigator.clipboard.writeText(getInviteText(modalUser));
        alert("Invite copied to clipboard! Send this to the user.");
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-slate-800/50 border border-slate-700 p-4 md:p-6 rounded-2xl relative">
        <div className="flex justify-between items-center mb-6">
            <div>
                <h2 className="text-xl md:text-2xl font-bold text-white">Phase 4: User Manager</h2>
                <p className="text-slate-400 text-sm">Manage access and generate invites.</p>
            </div>
            {!isAddingUser && (
                <button 
                    onClick={() => setIsAddingUser(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-emerald-900/50 flex items-center gap-2"
                >
                    <span>+</span> Add User
                </button>
            )}
        </div>

        {/* Add User Input */}
        {isAddingUser && (
            <div className="mb-6 bg-slate-900 p-4 rounded-xl border border-emerald-500/50 animate-fadeIn">
                <label className="block text-sm text-slate-400 mb-2">New User Name</label>
                <div className="flex gap-2">
                    <input 
                        autoFocus
                        type="text" 
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddUser()}
                        placeholder="e.g. Sister, Work Laptop..."
                        className="flex-1 bg-black/30 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <button onClick={handleAddUser} className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium">Create</button>
                    <button onClick={() => setIsAddingUser(false)} className="text-slate-400 px-4 py-2 hover:text-white">Cancel</button>
                </div>
            </div>
        )}
        
        {/* Import Section - Shown if needed */}
        {(parsedUsers.length === 0 || showImport) && (
          <div className="mb-8 bg-slate-900 p-4 rounded-xl border border-slate-800 animate-fadeIn">
             <div className="flex justify-between items-center mb-2">
                <h3 className="text-white font-medium">📥 Import Server Data</h3>
                {parsedUsers.length > 0 && (
                  <button onClick={() => setShowImport(false)} className="text-xs text-slate-400 hover:text-white">Hide</button>
                )}
             </div>
             <p className="text-slate-400 text-sm mb-3">
               Paste the output from your server terminal here to activate users.
             </p>
             <textarea
              value={serverOutput}
              onChange={(e) => parseOutput(e.target.value)}
              placeholder={`Paste terminal output here...\n...---VPN-JSON-START---\n{ "users": [...] }\n---VPN-JSON-END---`}
              className="w-full h-24 bg-black/50 border border-slate-700 rounded-lg p-4 font-mono text-xs text-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
            />
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          </div>
        )}

        {/* Action Bar (Update / Import) */}
        {!showImport && parsedUsers.length > 0 && (
            <div className="flex justify-end mb-4">
                <button 
                    onClick={() => setShowImport(true)}
                    className="text-xs text-slate-500 hover:text-emerald-400 underline"
                >
                    Update Server Data / Import New
                </button>
            </div>
        )}

        {/* User List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayUsers.map((user, idx) => (
                <div 
                    key={idx}
                    onClick={() => setModalUser(user)}
                    className={`
                        p-4 rounded-xl border cursor-pointer transition-all hover:scale-[1.02]
                        ${user.isPending 
                            ? 'bg-slate-900/30 border-orange-500/30 hover:border-orange-500' 
                            : 'bg-slate-800 border-slate-700 hover:border-emerald-500'}
                    `}
                >
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold shadow-inner ${user.isPending ? 'bg-orange-900/50 text-orange-400' : 'bg-emerald-900/50 text-emerald-400'}`}>
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h3 className="font-bold text-white">{user.name}</h3>
                                <p className={`text-xs ${user.isPending ? 'text-orange-400' : 'text-emerald-400'}`}>
                                    {user.isPending ? '⚠ Pending Update' : '● Active'}
                                </p>
                            </div>
                        </div>
                        <span className="text-slate-500 text-lg">→</span>
                    </div>
                </div>
            ))}
        </div>

        {/* USER DETAIL MODAL */}
        {modalUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
                <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden transform transition-all scale-100">
                    
                    {/* Modal Header */}
                    <div className="bg-slate-800 p-6 border-b border-slate-700 flex justify-between items-center">
                        <div>
                            <h3 className="text-xl font-bold text-white">{modalUser.name}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${modalUser.isPending ? 'bg-orange-500/20 text-orange-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                {modalUser.isPending ? 'Waiting for Server Update' : 'Ready to Connect'}
                            </span>
                        </div>
                        <button onClick={() => setModalUser(null)} className="text-slate-400 hover:text-white text-2xl">×</button>
                    </div>

                    {/* Modal Body */}
                    <div className="p-6 space-y-6">
                        {modalUser.isPending ? (
                            <div className="bg-orange-900/20 border border-orange-500/30 p-4 rounded-xl text-center">
                                <p className="text-orange-200 text-sm mb-4">
                                    You created this user, but the server hasn't generated their keys yet.
                                </p>
                                <button 
                                    onClick={onGoToScript}
                                    className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-lg shadow-lg"
                                >
                                    Update Server (Generate Keys)
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="bg-white p-4 rounded-xl flex justify-center">
                                     <QRCode value={modalUser.config || ''} size={180} />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={copyInvite}
                                        className="col-span-2 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2"
                                    >
                                        <span>📋</span> Copy Invite Message
                                    </button>
                                </div>
                                <p className="text-center text-xs text-slate-500">
                                    The invite includes the URL, Username, and Access Key.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Modal Footer */}
                    <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-between">
                        <button 
                            onClick={() => handleDeleteUser(modalUser.name)}
                            className="text-red-400 hover:text-red-300 text-sm font-medium px-4 py-2"
                        >
                            Delete User
                        </button>
                        <button 
                            onClick={() => setModalUser(null)}
                            className="text-slate-400 hover:text-white text-sm font-medium px-4 py-2"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default ClientSetup;