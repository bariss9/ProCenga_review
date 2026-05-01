/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Map as MapIcon, 
  Brain, 
  ShieldAlert, 
  TrendingUp,
  Settings,
  Bell,
  RefreshCw,
  Search,
  ChevronRight,
  BarChart3,
  Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Detection, Zone, Insight, AnimalType } from './types';
import { MOCK_ZONES } from './utils/mockData';
import MapComponent from './components/MapComponent';
import VideoFeed from './components/VideoFeed';
import { generateAnimalInsights } from './services/geminiService';

export default function App() {
  const [detections, setDetections] = useState<Detection[]>([]);
  const [zones] = useState<Zone[]>(MOCK_ZONES);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string | undefined>();
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'map' | 'video'>('map');
  const [activeDetection, setActiveDetection] = useState<Detection | null>(null);

  const handleDetectionSelect = (det: Detection) => {
    setActiveDetection(det);
    setActiveTab('video');
  };
  
  // Real-time Fetching from Express Backend
  useEffect(() => {
    let interval: NodeJS.Timeout;
    const fetchDetections = async () => {
      try {
        const response = await fetch('/api/detections');
        const data = await response.json();
        setDetections(data);
      } catch (err) {
        console.error("Failed to fetch detections:", err);
      }
    };

    fetchDetections();
    interval = setInterval(fetchDetections, 5000);
    return () => clearInterval(interval);
  }, []);

  const runAnalysis = async () => {
    setIsAnalysisLoading(true);
    try {
      const newInsights = await generateAnimalInsights(detections, zones);
      setInsights(newInsights);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalysisLoading(false);
    }
  };

  const totalCats = detections.filter(d => d.type === AnimalType.CAT).length;
  const totalDogs = detections.filter(d => d.type === AnimalType.DOG).length;

  // Mock chart data based on detections count
  const chartData = [
    { time: '10:00', cats: 12, dogs: 8 },
    { time: '12:00', cats: 18, dogs: 10 },
    { time: '14:00', cats: 15, dogs: 14 },
    { time: '16:00', cats: 22, dogs: 12 },
    { time: '18:00', cats: totalCats, dogs: totalDogs },
  ];

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-200 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 border-r border-slate-800 flex flex-col items-center lg:items-stretch bg-slate-900/50 backdrop-blur-xl">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-900/20">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div className="hidden lg:block">
            <h1 className="text-sm font-bold tracking-tight uppercase leading-none text-white">URBAN ANIMAL <span className="text-emerald-400 font-mono">AI</span></h1>
            <p className="text-[8px] uppercase tracking-[0.2em] text-slate-500 font-bold mt-1">Decision Support</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <NavItem icon={<MapIcon size={20} />} label="Spatial Intel" active />
          <NavItem icon={<Camera size={20} />} label="Live Feeds" />
          <NavItem icon={<Brain size={20} />} label="AI Decisions" />
          <NavItem icon={<BarChart3 size={20} />} label="Trends" />
          <NavItem icon={<Settings size={20} />} label="Configuration" />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/40 rounded-xl p-4 hidden lg:block border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="w-3 h-3 text-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Core Network</span>
            </div>
            <div className="text-[10px] font-medium text-slate-400">Node Cluster: EU-IST-04</div>
            <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
              <motion.div 
                className="bg-emerald-500 h-full"
                animate={{ width: '100%', opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950 grid-pattern overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-md">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Intelligence Processing
            </div>
            <div className="hidden md:flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              <span className="text-white">Active Task:</span>
              <span className="text-emerald-400 bg-emerald-500/10 px-2 rounded tracking-widest">Video Telemetry Analysis</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
              <button 
                onClick={() => setActiveTab('map')}
                className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'map' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
              >Cartography</button>
              <button 
                onClick={() => setActiveTab('video')}
                className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'video' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
              >Optical Feed</button>
            </div>
            <div className="w-px h-6 bg-slate-800 mx-2" />
            <button className="p-2 text-slate-500 hover:text-white transition-colors">
              <Search size={18} />
            </button>
            <div className="w-8 h-8 rounded bg-emerald-500 flex items-center justify-center text-[10px] font-black text-slate-950 shadow-lg shadow-emerald-900/20">
              NV
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 p-8 grid grid-cols-12 gap-8 overflow-y-auto">
          {/* Main Visualizer Area */}
          <div className="col-span-12 xl:col-span-8 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-4xl font-light tracking-tighter text-white mb-1">
                  Urban Activity <span className="text-blue-500 font-bold italic">Matrix</span>
                </h1>
                <p className="text-neutral-500 text-xs font-mono uppercase tracking-widest">Zone Analysis & Population Tracking System</p>
              </div>
              <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-2xl border border-slate-800 backdrop-blur">
                <div className="px-4 py-1 border-r border-slate-800">
                  <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest mb-1">Feline Group</div>
                  <div className="text-xl font-mono font-bold tabular-nums text-slate-100">{totalCats}</div>
                </div>
                <div className="px-4 py-1">
                  <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Canine Group</div>
                  <div className="text-xl font-mono font-bold tabular-nums text-slate-100">{totalDogs}</div>
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-[450px] relative bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
              <AnimatePresence mode="wait">
                {activeTab === 'map' ? (
                  <motion.div 
                    key="map"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    className="h-full"
                  >
                    <MapComponent 
                      detections={detections} 
                      zones={zones} 
                      selectedZoneId={selectedZoneId} 
                      onDetectionClick={handleDetectionSelect}
                    />
                  </motion.div>
                ) : (
                  <motion.div 
                    key="video"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    className="h-full"
                  >
                    <VideoFeed activeDetection={activeDetection} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Trends Panel */}
            <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 shadow-xl backdrop-blur-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold tracking-tight uppercase text-[10px] italic tracking-[0.2em] text-slate-400">Temporal Analytics</h3>
                </div>
                <select className="bg-slate-800 border border-slate-700 rounded-md text-[10px] font-bold uppercase tracking-widest px-3 py-1 text-slate-300">
                  <option>Last 24 Hours</option>
                  <option>Last 7 Days</option>
                </select>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorCats" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorDogs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                    <XAxis dataKey="time" stroke="#444" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#444" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: '8px', fontSize: '10px' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="cats" stroke="#a855f7" fillOpacity={1} fill="url(#colorCats)" />
                    <Area type="monotone" dataKey="dogs" stroke="#3b82f6" fillOpacity={1} fill="url(#colorDogs)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Side Info Panel */}
          <div className="col-span-12 xl:col-span-4 flex flex-col gap-8">
            {/* AI Decision Module */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-2xl">
              <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-lg">
                    <Brain className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <h2 className="font-bold tracking-tight text-xs uppercase text-slate-100">AI Predictive Engine</h2>
                    <p className="text-[8px] text-slate-500 font-mono tracking-widest uppercase">Actionable Intel</p>
                  </div>
                </div>
                <button 
                  onClick={runAnalysis}
                  disabled={isAnalysisLoading || detections.length === 0}
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full text-[10px] font-bold uppercase tracking-[0.15em] transition-all disabled:opacity-50 text-slate-300"
                >
                  <RefreshCw size={12} className={isAnalysisLoading ? 'animate-spin' : ''} />
                  Compute
                </button>
              </div>
              <div className="max-h-[400px] overflow-y-auto p-6 space-y-4">
                <AnimatePresence mode="popLayout">
                  {insights.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-16 opacity-30"
                    >
                      <Brain className="w-16 h-16 mx-auto mb-4" />
                      <p className="text-xs uppercase tracking-widest font-bold italic">Awaiting Telemetry</p>
                    </motion.div>
                  ) : (
                    insights.map((insight) => (
                      <InsightCard key={insight.id} insight={insight} />
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Active Inventory / Units */}
            <div className="bg-slate-900/40 rounded-3xl border border-slate-800 shadow-xl overflow-hidden flex-1 backdrop-blur">
              <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
                <h2 className="font-bold tracking-tight text-[10px] uppercase tracking-[0.2em] text-slate-400">Sector Priorities</h2>
                <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
              </div>
              <div className="divide-y divide-slate-800/50">
                {zones.map(zone => (
                  <button 
                    key={zone.id}
                    onClick={() => setSelectedZoneId(zone.id === selectedZoneId ? undefined : zone.id)}
                    className={`w-full p-6 text-left hover:bg-white/[0.02] transition-all flex items-center justify-between group ${selectedZoneId === zone.id ? 'bg-white/[0.03]' : ''}`}
                  >
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-widest group-hover:text-emerald-400 transition-colors text-slate-300">{zone.name}</div>
                      <div className="flex items-center gap-3">
                        <div className={`text-[10px] font-bold uppercase tracking-tighter ${
                          zone.status === 'critical' ? 'text-orange-500' : zone.status === 'monitored' ? 'text-amber-500' : 'text-emerald-500'
                        }`}>
                          {zone.status === 'critical' ? 'CRITICAL_DENSITY' : zone.status.toUpperCase() + '_PRIORITY'}
                        </div>
                        <div className="w-1 h-1 bg-slate-700 rounded-full" />
                        <div className="text-[9px] font-medium text-slate-500 uppercase tracking-widest">Feed: {zone.feedingNeed}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-lg font-mono font-bold text-slate-100">{zone.density.toFixed(1)}</div>
                        <div className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">D_INDEX</div>
                      </div>
                      <ChevronRight size={14} className={`text-slate-700 group-hover:text-slate-400 transition-all ${selectedZoneId === zone.id ? 'rotate-90 text-emerald-500' : ''}`} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bar */}
        <footer className="px-8 py-2 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between backdrop-blur-md">
          <div className="flex items-center gap-4 text-[10px] font-mono">
            <span className="text-emerald-500 font-bold">CORE_LOG:</span>
            <span className="text-slate-500 hidden sm:inline">[{new Date().toLocaleTimeString()}] Telemetry sync successful.</span>
            <span className="text-slate-500 hidden lg:inline">[{new Date().toLocaleTimeString()}] Zone {zones[0].name} saturation monitored.</span>
          </div>
          <div className="text-[10px] text-slate-600 italic">
            Privacy compliant - Animal species only - Anonymized node processing
          </div>
        </footer>
      </main>
    </div>
  );
}


function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all ${
      active ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-900/40 font-bold' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
    }`}>
      {icon}
      <span className="text-[10px] uppercase tracking-widest hidden lg:block">{label}</span>
    </button>
  );
}

function InsightCard({ insight }: { insight: Insight; key?: string }) {
  const priorityColors = {
    info: 'border-blue-500/30 bg-blue-500/5',
    warning: 'border-orange-500/30 bg-orange-500/5',
    alert: 'border-red-500/30 bg-red-500/5'
  };

  const Icon = insight.priority === 'alert' ? ShieldAlert : insight.priority === 'warning' ? Bell : Brain;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-4 rounded-xl border ${priorityColors[insight.priority]} group cursor-pointer hover:border-neutral-700 transition-colors`}
    >
      <div className="flex items-start gap-4">
        <div className={`p-2 rounded-lg ${
          insight.priority === 'alert' ? 'bg-red-500/20 text-red-500' : 
          insight.priority === 'warning' ? 'bg-orange-500/20 text-orange-500' : 
          'bg-blue-500/20 text-blue-500'
        }`}>
          <Icon size={18} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-bold tracking-tight group-hover:text-white transition-colors">{insight.title}</h3>
            <span className="text-[10px] text-neutral-600 font-mono">{new Date(insight.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed mb-2">{insight.message}</p>
          {insight.zoneId && (
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-blue-500 uppercase tracking-widest px-2 py-0.5 bg-blue-500/10 rounded w-fit">
              <MapIcon size={10} />
              Ref: {insight.zoneId}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
