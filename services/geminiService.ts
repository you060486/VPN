import { GoogleGenAI, Type } from "@google/genai";
import { VpsConfig } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is available.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateVpnScript = async (config: VpsConfig): Promise<{ script: string; explanation: string }> => {
  const ai = getAiClient();
  
  const peerList = config.peers.map(p => `- Name: ${p.name}, IP: ${p.ip}/32`).join('\n');

  const prompt = `
    Act as a Senior Network Reliability Engineer. 
    Write a robust, idempotent Bash script to set up a WireGuard VPN server on ${config.os}.
    
    The script must:
    1. Update system packages.
    2. Install WireGuard and qrencode.
    3. Enable IP forwarding (sysctl).
    4. Generate Private/Public keys for the Server.
    5. Generate Private/Public keys for EACH client defined below:
       ${peerList}
    6. Create /etc/wireguard/wg0.conf:
       - Server listens on UDP port ${config.port}.
       - Server internal IP: 10.0.0.1/24.
       - PostUp/PostDown iptables masquerading on default interface.
       - Add a [Peer] block for EACH client.
    7. Enable and start wg-quick@wg0.
    8. CRITICAL: At the very end of the script, it MUST echo a JSON object containing the configuration for each user.
       The JSON must be wrapped in specific delimiters: "---VPN-JSON-START---" and "---VPN-JSON-END---".
       
       The JSON structure must be:
       {
         "serverIp": "<DETECTED_PUBLIC_IP>",
         "users": [
           { "name": "Admin", "config": "[Interface]..." },
           { "name": "Phone", "config": "[Interface]..." }
         ]
       }
       
       Use 'curl -s ifconfig.me' to get the public IP for the config.

    Output Format:
    Return a JSON object with:
    - "script": The full bash script.
    - "explanation": A brief Markdown summary.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            script: { type: Type.STRING },
            explanation: { type: Type.STRING },
          },
          required: ["script", "explanation"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate VPN script.");
  }
};

export const chatWithAiSysadmin = async (history: { role: string; parts: { text: string }[] }[], newMessage: string) => {
  const ai = getAiClient();
  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: "You are an expert Linux Sysadmin and Network Security specialist helping a user set up a personal VPN. Be concise, technical but accessible, and prioritize security.",
    },
    history: history,
  });

  const response = await chat.sendMessage({ message: newMessage });
  return response.text;
};
