import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Maximize2, Pause, Play, Activity } from 'lucide-react';
import { Detection } from '../types';

interface DetectionOverlay {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  confidence: number;
}

interface VideoFeedProps {
  activeDetection: Detection | null;
}

export default function VideoFeed({ activeDetection }: VideoFeedProps) {
  const [overlays, setOverlays] = useState<DetectionOverlay[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);
  
  // Simulated camera names based on detection IDs or types
  const cameraLabel = activeDetection 
    ? `CCTV-NODE-${activeDetection.id.slice(-4).toUpperCase()}`
    : "SCANNING_GRID_ALPHA";

  useEffect(() => {
    if (!isPlaying) {
      setOverlays([]);
      return;
    }

    const interval = setInterval(() => {
      const newOverlays: DetectionOverlay[] = [];
      
      if (activeDetection) {
        // High confidence on the target detection
        newOverlays.push({
          id: activeDetection.id,
          x: 40 + (Math.random() * 10 - 5), // Jitter
          y: 45 + (Math.random() * 10 - 5),
          w: 15,
          h: 20,
          label: activeDetection.type === 'cat' ? 'Cat' : 'Dog',
          confidence: activeDetection.confidence
        });

        // Add some noise detections occasionally
        if (Math.random() > 0.7) {
          newOverlays.push({
            id: 'random-' + Math.random(),
            x: Math.random() * 80,
            y: Math.random() * 80,
            w: 10,
            h: 12,
            label: Math.random() > 0.5 ? 'Cat' : 'Dog',
            confidence: 0.6 + Math.random() * 0.3
          });
        }
      } else {
        // Just general scanning noise
        const count = Math.floor(Math.random() * 3);
        for(let i=0; i<count; i++) {
          newOverlays.push({
            id: 'noise-' + i,
            x: 10 + Math.random() * 70,
            y: 20 + Math.random() * 50,
            w: 8 + Math.random() * 15,
            h: 12 + Math.random() * 15,
            label: Math.random() > 0.4 ? 'Cat' : 'Dog',
            confidence: 0.88 + Math.random() * 0.1
          });
        }
      }
      setOverlays(newOverlays);
    }, 1500);
    
    return () => clearInterval(interval);
  }, [isPlaying, activeDetection]);

  return (
    <div className="relative w-full h-full bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl group flex flex-col items-center justify-center">
      {/* Cityscape Mock Background */}
      <div className="absolute inset-0 bg-slate-950 overflow-hidden">
        <img 
          src={activeDetection?.type === 'cat' 
            ? "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=1200&auto=format&fit=crop" 
            : "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=1200&auto=format&fit=crop"} 
          className="w-full h-full object-cover opacity-30 grayscale blur-[2px]" 
          alt="Visual Context" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key="player" 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="relative w-full h-full"
        >
          {/* AI Bounding Boxes */}
          <div className="absolute inset-0 z-20 pointer-events-none">
            {overlays.map(box => (
              <motion.div
                key={box.id}
                initial={{ opacity: 0 }}
                animate={{ 
                  opacity: 1,
                  left: `${box.x}%`,
                  top: `${box.y}%`,
                  width: `${box.w}%`,
                  height: `${box.h}%`
                }}
                className={`absolute border-2 rounded-sm transition-all duration-300 ${box.label === 'Cat' ? 'border-cyan-400 bg-cyan-400/10' : 'border-emerald-400 bg-emerald-400/10'}`}
              >
                <div className={`absolute -top-5 left-0 text-[8px] font-black px-1.5 py-0.5 whitespace-nowrap uppercase italic ${box.label === 'Cat' ? 'bg-cyan-400 text-slate-950' : 'bg-emerald-400 text-slate-950'}`}>
                  AI_{box.label.toUpperCase()} {(box.confidence * 100).toFixed(0)}%
                </div>
                <div className="absolute -top-0.5 -left-0.5 w-1.5 h-1.5 border-t border-l border-white" />
                <div className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 border-b border-r border-white" />
              </motion.div>
            ))}
          </div>

          {/* Scanning Line */}
          {isPlaying && (
            <motion.div 
              className="absolute top-0 left-0 w-full h-0.5 bg-emerald-400 shadow-[0_0_15px_#34d399] z-10"
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
          )}

          {/* Overlay UI */}
          <div className="absolute top-4 left-4 flex gap-2 z-30">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-950/80 backdrop-blur-md rounded-full border border-slate-800">
              <Camera className="w-3 h-3 text-emerald-500" />
              <span className="text-[8px] font-bold uppercase tracking-widest text-slate-300">{cameraLabel}</span>
            </div>
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-950/80 backdrop-blur-md rounded-full border border-slate-800">
              <Activity className="w-3 h-3 text-cyan-400" />
              <span className="text-[8px] font-bold uppercase tracking-widest text-slate-400">LATENCY: 14ms</span>
            </div>
          </div>

          <div className="absolute bottom-4 left-4 z-30 flex gap-2">
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-3 bg-emerald-500 text-slate-950 rounded-xl shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all"
            >
              {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            </button>
            <div className="px-4 py-2 bg-slate-950/80 backdrop-blur-md border border-slate-700 text-[8px] font-bold uppercase tracking-widest rounded-xl text-slate-400 flex items-center">
              Processing: <span className="text-emerald-400 ml-2">Active Edge Analysis</span>
            </div>
          </div>

          <div className="absolute bottom-4 right-4 z-30 flex gap-2">
            <button className="p-2 bg-slate-950/80 backdrop-blur-md rounded-xl border border-slate-800 text-slate-400 hover:text-white transition-all">
              <Maximize2 size={14} />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
      
      <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-l-2 border-slate-800/30 rounded-tl-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 border-b-2 border-r-2 border-slate-800/30 rounded-br-3xl pointer-events-none" />
    </div>
  );
}
