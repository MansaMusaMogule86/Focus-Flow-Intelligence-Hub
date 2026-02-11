
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { User } from '../types';

// Manual implementation of encode and decode as required by guidelines
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Custom decoding for raw PCM audio data as requested by guidelines
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface WarRoomProps {
  user: User;
  onClose: () => void;
}

const WarRoom: React.FC<WarRoomProps> = ({ user, onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startSession = async () => {
    if (isConnecting || isActive) return;
    
    // AUTHORIZATION GUARD: Required for Native Audio models
    if (typeof (window as any).aistudio?.hasSelectedApiKey === 'function') {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
        // Continue after trigger
      }
    }

    setIsConnecting(true);
    // Always create a new GoogleGenAI instance right before making an API call to use the most up-to-date key.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Initialize Audio Contexts for input and output
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    inputContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            
            if (!inputContextRef.current) return;

            // Stream audio from the microphone to the model
            const source = inputContextRef.current.createMediaStreamSource(stream);
            const processor = inputContextRef.current.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmData = new Uint8Array(int16.buffer);
              const base64 = encode(pcmData);
              
              // CRITICAL: Solely rely on sessionPromise resolves to send data to avoid race conditions and stale closures.
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ 
                  media: { data: base64, mimeType: 'audio/pcm;rate=16000' } 
                });
              });
            };
            
            source.connect(processor);
            processor.connect(inputContextRef.current.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Process model's output audio bytes
            if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data && audioContextRef.current) {
              const base64 = message.serverContent.modelTurn.parts[0].inlineData.data;
              
              nextStartTimeRef.current = Math.max(
                nextStartTimeRef.current,
                audioContextRef.current.currentTime,
              );
              
              const audioBuffer = await decodeAudioData(
                decode(base64),
                audioContextRef.current,
                24000,
                1,
              );
              
              const source = audioContextRef.current.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(audioContextRef.current.destination);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
              });

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current = nextStartTimeRef.current + audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            // Handle interrupted signal to stop and clear audio playback queue
            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current.values()) {
                try { source.stop(); } catch(e) {}
              }
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            if (message.serverContent?.outputTranscription) {
              setTranscription(prev => [...prev.slice(-5), `Coach Kay: ${message.serverContent!.outputTranscription!.text}`]);
            }
            if (message.serverContent?.inputTranscription) {
              setTranscription(prev => [...prev.slice(-5), `You: ${message.serverContent!.inputTranscription!.text}`]);
            }
          },
          onerror: (e) => {
            console.error("War Room Error", e);
            stopSession();
          },
          onclose: () => {
            console.debug("War Room Session Closed");
            stopSession();
          },
        },
        config: {
          responseModalities: [Modality.AUDIO], // Must be an array with exactly one AUDIO element
          systemInstruction: `You are Coach Kay in the Focus Flow Elevation (FFE) Intelligence Hub Elite War Room. This is a high-stakes, real-time voice session. Be direct, executive, and incredibly strategic. You are speaking to a high-performer. Collapsed time is the goal. No fluff.`,
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        }
      });
      
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsConnecting(false);
      cleanupAudio();
    }
  };

  const cleanupAudio = () => {
    sourcesRef.current.forEach(s => {
      try { s.stop(); } catch(e) {}
    });
    sourcesRef.current.clear();

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(console.error);
    }
    if (inputContextRef.current && inputContextRef.current.state !== 'closed') {
      inputContextRef.current.close().catch(console.error);
    }
    
    audioContextRef.current = null;
    inputContextRef.current = null;
    nextStartTimeRef.current = 0;
  };

  const stopSession = () => {
    setIsActive(false);
    setIsConnecting(false);

    if (sessionRef.current) {
      const session = sessionRef.current;
      sessionRef.current = null;
      try { session.close(); } catch(e) {}
    }

    cleanupAudio();
    onClose();
  };

  // Ensure cleanup on component unmount
  useEffect(() => {
    return () => {
      if (sessionRef.current) {
        sessionRef.current.close();
      }
      cleanupAudio();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex flex-col items-center justify-center p-10 animate-fade-in">
      <div className="max-w-4xl w-full text-center space-y-12">
        <header>
          <p className="text-[#d4af37] text-[10px] font-bold uppercase tracking-[0.5em] mb-4">Elite Tier Feature</p>
          <h2 className="text-6xl font-brand font-bold text-white tracking-tighter">The War Room</h2>
          <p className="text-gray-500 mt-4 text-lg">Real-time Strategic Frequency in the FFE Hub</p>
        </header>

        <div className="relative py-20 flex items-center justify-center">
          {/* Visualizer Circles */}
          <div className={`absolute w-64 h-64 rounded-full border-2 border-[#d4af37]/20 ${isActive ? 'animate-ping' : ''}`}></div>
          <div className={`absolute w-48 h-48 rounded-full border-2 border-[#d4af37]/40 ${isActive ? 'animate-pulse' : 'animate-none'}`}></div>
          <div className="w-32 h-32 rounded-full gold-gradient flex items-center justify-center shadow-[0_0_50px_rgba(212,175,55,0.4)] z-10">
            <svg className="w-12 h-12 text-black" fill="currentColor" viewBox="0 0 20 20"><path d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" /></svg>
          </div>
        </div>

        <div className="h-40 overflow-hidden flex flex-col justify-end space-y-2 px-10">
          {transcription.map((line, i) => (
            <p key={i} className={`text-sm ${line.startsWith('You') ? 'text-gray-500' : 'gold-text font-bold'} animate-fade-in`}>
              {line}
            </p>
          ))}
          {!isActive && !isConnecting && <p className="text-gray-600 italic">Ready to engage the strategic link.</p>}
          {isConnecting && <p className="gold-text animate-pulse">Establishing Secure Neural Uplink...</p>}
        </div>

        <div className="flex justify-center space-x-6">
          {!isActive ? (
            <button 
              onClick={startSession}
              disabled={isConnecting}
              className="px-12 py-5 gold-gradient text-black font-bold uppercase tracking-widest rounded-2xl shadow-2xl hover:scale-105 transition-all"
            >
              {isConnecting ? 'Connecting...' : 'Enter War Room'}
            </button>
          ) : (
            <button 
              onClick={stopSession}
              className="px-12 py-5 bg-red-600 text-white font-bold uppercase tracking-widest rounded-2xl shadow-2xl hover:scale-105 transition-all"
            >
              Terminate Session
            </button>
          )}
          <button onClick={onClose} className="px-12 py-5 text-gray-500 font-bold uppercase tracking-widest hover:text-white transition-all">
            Exit
          </button>
        </div>
      </div>
      
      <div className="absolute bottom-10 text-[10px] text-gray-800 uppercase tracking-[1em] font-black">
        Encrypted Executive Link • Zero Latency Protocol
      </div>
    </div>
  );
};

export default WarRoom;
