import React, { useState, useEffect, useCallback } from 'react';
import { 
  Tv, 
  Radar as RadarIcon, 
  Map as MapIcon, 
  Clock, 
  Calendar,
  Activity,
  Globe,
  AlertTriangle,
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  Minus,
  ExternalLink,
  Bitcoin,
  Coins,
  Droplets,
  Zap,
  Loader2,
  X,
  Power,
  PowerOff,
  Maximize2,
  VolumeX,
  Settings,
  Radio,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  ResponsiveContainer, 
  YAxis, 
  Tooltip 
} from 'recharts';
import { scanNewsWithAI, RadarAnalysis, RadarAlert } from './services/aiRadarService';

const NEWS_CHANNELS = [
  { id: 'bNyUyrR0PHo', name: 'الجزيرة' },
  { id: 'rvJOGTSQNj8', name: 'العربية' },
  { id: 'n7eQejkXbnM', name: 'سكاي نيوز' },
  { id: 'U--OjmpjF5o', name: 'TRT عربي' },
  { id: '4N5jTVWB7vA', name: 'فرانس 24' },
  { id: '3ursYA8HMeo', name: 'RT Arabic' },
];

const SURVEILLANCE_CHANNELS = [
  { id: 'gmtlJ_m2r5A', name: 'طوكيو - شيبويا' },
  { id: 'dpx0xxbPLN8', name: 'نيويورك - تايمز سكوير' },
  { id: '4E-iFtUM2kk', name: 'البندقية - إيطاليا' },
  { id: '-zGuR1qVKrU', name: 'لندن - جسر البرج' },
];

const TradingViewWidget = ({ symbol, title, icon }: { symbol: string, title: string, icon: React.ReactNode }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className="bg-zinc-900/50 backdrop-blur-sm rounded-2xl border border-zinc-800 shadow-xl h-64 flex flex-col overflow-hidden relative group transition-all hover:border-cyan-500/30">
      <div className="p-4 border-b border-white/5 flex justify-between items-center bg-black/20 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-black/40 rounded-xl border border-white/5 group-hover:border-cyan-500/30 transition-colors">{icon}</div>
          <div className="flex flex-col">
            <span className="text-zinc-100 font-bold text-sm uppercase tracking-tight">{title}</span>
            <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-tighter">معرف_المصدر: {symbol.split(':')[0]}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.5)] ${isLoaded ? 'bg-cyan-500' : 'bg-zinc-600'}`} />
          <span className="text-[10px] font-black text-cyan-500/80 uppercase tracking-widest">
            {isLoaded ? 'بث_مباشر' : 'جاري_الاتصال'}
          </span>
        </div>
      </div>
      
      <div className="flex-grow w-full relative">
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/20 backdrop-blur-sm z-20">
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
              <span className="text-[8px] font-mono text-cyan-500/50 uppercase tracking-widest">جاري مزامنة البث...</span>
            </div>
          </div>
        )}
        <iframe
          title={title}
          scrolling="no"
          onLoad={() => setIsLoaded(true)}
          src={`https://www.tradingview-widget.com/embed-widget/mini-symbol-overview/?locale=en&symbol=${symbol}&width=100%25&height=100%25&plotLineColorGrowing=rgba(6,%20182%2C%20212%2C%201)&plotLineColorFalling=rgba(244%2C%2063%2C%2094%2C%201)&gridLineColor=rgba(240%2C%20243%2C%20250%2C%200)&scaleFontColor=rgba(120%2C%20123%2C%20134%2C%201)&underLineColor=rgba(6%2C%20182%2C%20212%2C%200.3)&underLineBottomColor=rgba(6%2C%20182%2C%20212%2C%200)&isTransparent=true&autosize=true&chartType=area&theme=dark`}
          style={{ width: '100%', height: '100%', border: 'none' }}
        />
      </div>
      
      {/* Bottom Status Bar */}
      <div className="px-4 py-1.5 bg-black/40 border-t border-white/5 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-mono text-zinc-600 uppercase">التأخير:</span>
          <span className="text-[8px] font-mono text-emerald-500/70">12ms</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-mono text-zinc-600 uppercase">التشفير:</span>
          <span className="text-[8px] font-mono text-cyan-500/70">AES-256</span>
        </div>
      </div>
    </div>
  );
};

const NewsRadar = ({ isScanning, isActive }: { isScanning: boolean; isActive: boolean }) => {
  const [angle, setAngle] = useState(0);
  
  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setAngle(prev => (prev + (isScanning ? 6 : 1.5)) % 360);
    }, 20);
    return () => clearInterval(interval);
  }, [isScanning, isActive]);

  return (
    <div className={`relative w-56 h-56 rounded-full border-2 ${!isActive ? 'border-zinc-900 grayscale opacity-40' : isScanning ? 'border-cyan-500 shadow-[0_0_40px_rgba(6,182,212,0.4)]' : 'border-zinc-800'} bg-black/90 overflow-hidden transition-all duration-700`}>
      {/* Radar Grid Background */}
      <div className="absolute inset-0 opacity-20" 
           style={{ backgroundImage: 'radial-gradient(circle, #06b6d4 0.5px, transparent 0.5px)', backgroundSize: '20px 20px' }} />
      
      {/* Radar Rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-full h-full border border-cyan-500/10 rounded-full" />
        <div className="absolute w-[80%] h-[80%] border border-cyan-500/20 rounded-full" />
        <div className="absolute w-[60%] h-[60%] border border-cyan-500/20 rounded-full" />
        <div className="absolute w-[40%] h-[40%] border border-cyan-500/20 rounded-full" />
        <div className="absolute w-[20%] h-[20%] border border-cyan-500/30 rounded-full" />
        
        {/* Crosshair */}
        <div className="absolute w-full h-px bg-cyan-500/20" />
        <div className="absolute w-px h-full bg-cyan-500/20" />
        
        {/* Degree Markers */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
          <div key={deg} className="absolute w-full h-full" style={{ transform: `rotate(${deg}deg)` }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-2 bg-cyan-500/40" />
            <span className="absolute top-3 left-1/2 -translate-x-1/2 text-[6px] font-mono text-cyan-500/40">{deg}°</span>
          </div>
        ))}
      </div>
      
      {/* Sweep */}
      {isActive && (
        <div 
          className="absolute inset-0 origin-center"
          style={{ 
            transform: `rotate(${angle}deg)`,
            background: 'conic-gradient(from 0deg, transparent 0deg, rgba(6, 182, 212, 0.4) 40deg, transparent 40deg)'
          }}
        />
      )}

      {/* Offline Overlay */}
      {!isActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] z-30">
          <PowerOff size={32} className="text-rose-500/40 mb-2" />
          <span className="text-[9px] font-black text-rose-500/60 uppercase tracking-[0.4em] animate-pulse">الرادار_متوقف</span>
        </div>
      )}
      
      {/* Tactical Data Overlays */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5 pointer-events-none">
        <span className="text-[6px] font-mono text-cyan-500/60 uppercase tracking-widest">قفل_السمت</span>
        <span className="text-[8px] font-mono text-cyan-400 font-bold">{isActive ? Math.floor(angle) : '---'}°</span>
      </div>

      <div className="absolute bottom-4 left-4 flex flex-col pointer-events-none">
        <span className="text-[5px] font-mono text-zinc-500 uppercase">المدى_كم</span>
        <span className="text-[7px] font-mono text-zinc-300">4,200.00</span>
      </div>

      <div className="absolute bottom-4 right-4 flex flex-col items-end pointer-events-none">
        <span className="text-[5px] font-mono text-zinc-500 uppercase">قوة_الإشارة</span>
        <span className="text-[7px] font-mono text-emerald-500">98.4%</span>
      </div>
      
      {/* Blips */}
      <motion.div 
        animate={{ opacity: [0, 1, 0.2, 1, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
        className="absolute top-[30%] left-[40%] w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_15px_#22d3ee]"
      />
      <motion.div 
        animate={{ opacity: [0, 1, 0.2, 1, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 4, repeat: Infinity, delay: 1.5 }}
        className="absolute bottom-[40%] right-[30%] w-2 h-2 bg-rose-500 rounded-full shadow-[0_0_15px_#f43f5e]"
      />
      <motion.div 
        animate={{ opacity: [0, 1, 0.2, 1, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 5, repeat: Infinity, delay: 2.5 }}
        className="absolute top-[60%] left-[20%] w-1.5 h-1.5 bg-orange-500 rounded-full shadow-[0_0_15px_#f59e0b]"
      />
      
      {/* Center Point */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className={`w-1.5 h-1.5 ${isScanning ? 'bg-cyan-400 animate-ping' : 'bg-cyan-500'} rounded-full shadow-[0_0_10px_rgba(6,182,212,0.8)]`} />
      </div>

      {isScanning && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px] z-20">
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              <Loader2 className="text-cyan-500 animate-spin" size={32} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-1 h-1 bg-cyan-500 rounded-full animate-ping" />
              </div>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.4em] animate-pulse">مسح_عميق</span>
              <span className="text-[7px] font-mono text-cyan-500/50 uppercase tracking-widest">الرابط_العصبي_نشط</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [time, setTime] = useState(new Date());
  const [isScanning, setIsScanning] = useState(false);
  const [radarData, setRadarData] = useState<RadarAnalysis | null>(null);
  const [lastScanTime, setLastScanTime] = useState<string | null>(null);
  const [activeAlert, setActiveAlert] = useState<RadarAlert | null>(null);
  const [isRadarActive, setIsRadarActive] = useState(false);
  const [selectedNewsChannel, setSelectedNewsChannel] = useState<string>(NEWS_CHANNELS[0].id);
  const [surveillanceCategory, setSurveillanceCategory] = useState<string>('الكل');

  const handleRadarScan = useCallback(async () => {
    if (isScanning || !isRadarActive) return;
    setIsScanning(true);
    try {
      const result = await scanNewsWithAI();
      setRadarData(result);
      setLastScanTime(new Date().toLocaleTimeString('en-GB'));
      
      if (result.criticalAlert && result.criticalAlert.isHouthiAttack) {
        setActiveAlert(result.criticalAlert);
      }
    } catch (error) {
      console.error("Scan failed", error);
    } finally {
      setIsScanning(false);
    }
  }, [isScanning]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    
    // Initial scan
    if (isRadarActive) {
      handleRadarScan();
    }

    // Auto scan every 2 minutes for continuous monitoring
    const scanTimer = setInterval(() => {
      if (isRadarActive) {
        handleRadarScan();
      }
    }, 120000);

    return () => {
      clearInterval(timer);
      clearInterval(scanTimer);
    };
  }, [handleRadarScan, isRadarActive]);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-cyan-500/30 overflow-x-hidden">
      {/* Global Alert Banner */}
      <AnimatePresence>
        {activeAlert && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-rose-600 text-white overflow-hidden relative z-[60] border-b border-rose-500 shadow-[0_0_30px_rgba(225,29,72,0.3)]"
          >
            <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-white/20 p-2 rounded-lg animate-pulse shrink-0">
                  <AlertTriangle size={20} />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-80">تنبيه أمني عاجل - رصد هجوم</span>
                    <span className="text-[8px] font-mono bg-black/20 px-1.5 rounded uppercase">{activeAlert.timestamp || 'الآن'}</span>
                  </div>
                  <h4 className="text-sm font-bold leading-tight">{activeAlert.title}</h4>
                  <p className="text-xs opacity-90 mt-0.5 max-w-3xl">{activeAlert.description}</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveAlert(null)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors shrink-0"
                title="إغلاق التنبيه"
              >
                <X size={20} />
              </button>
            </div>
            <motion.div 
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 30, ease: "linear" }}
              onAnimationComplete={() => setActiveAlert(null)}
              className="absolute bottom-0 left-0 h-1 bg-white/30 w-full origin-left" 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">هنا يعرض تاريخ اليومي و ساعة</span>
          <div className="flex items-center gap-6 text-zinc-400">
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-cyan-500" />
              <span className="text-[11px] font-bold uppercase tracking-widest">
                {time.toLocaleDateString('ar-SA-u-nu-latn', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <div className="flex items-center gap-2 border-l border-zinc-800 pl-6">
              <Clock size={14} className="text-cyan-500" />
              <span className="text-sm font-mono font-black text-cyan-400 tracking-tighter">
                {time.toLocaleTimeString('en-GB')}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <h1 className="text-2xl font-black tracking-tighter text-zinc-100">غرفة العمليات</h1>
          </div>
          <div className="p-2 bg-cyan-500/20 rounded-lg border border-cyan-500/40">
            <Activity size={24} className="text-cyan-400" />
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto p-6 space-y-12">
        
        {/* Section 1: Tactical Map */}
        <section className="space-y-6">
          <div className="text-center">
            <h2 className="text-3xl font-black text-rose-500 uppercase tracking-tighter">خريطة تفاعلية تكتيكية لوضع العالمي</h2>
          </div>
          <div className="bg-emerald-500/10 backdrop-blur-md rounded-3xl p-12 border border-emerald-500/20 shadow-2xl min-h-[400px] relative overflow-hidden group">
            <div className="absolute inset-0 opacity-[0.05]" 
                 style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
            
            <div className="relative h-full flex flex-col items-center justify-center gap-8">
              <motion.div 
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="relative"
              >
                <Globe size={250} className="text-cyan-500/10" />
                <motion.div 
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute top-1/4 left-1/3 w-4 h-4 bg-cyan-500 rounded-full border-2 border-black shadow-[0_0_15px_rgba(6,182,212,0.5)]" 
                />
                <motion.div 
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                  className="absolute top-1/2 right-1/4 w-4 h-4 bg-rose-500 rounded-full border-2 border-black shadow-[0_0_15px_rgba(244,63,94,0.5)]" 
                />
                <motion.div 
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                  className="absolute bottom-1/4 left-1/2 w-4 h-4 bg-orange-500 rounded-full border-2 border-black shadow-[0_0_15px_rgba(245,158,11,0.5)]" 
                />
              </motion.div>
              
              <div className="text-center space-y-2">
                <p className="text-xl font-black text-zinc-100 uppercase tracking-[0.3em]">Global Surveillance System</p>
                <p className="text-zinc-500 font-bold tracking-widest uppercase text-[10px]">مراقبة حية للنشاطات التكتيكية حول العالم</p>
              </div>
            </div>

            <div className="absolute top-8 left-8 w-12 h-12 border-t border-l border-zinc-700 rounded-tl-2xl" />
            <div className="absolute top-8 right-8 w-12 h-12 border-t border-r border-zinc-700 rounded-tr-2xl" />
            <div className="absolute bottom-8 left-8 w-12 h-12 border-b border-l border-zinc-700 rounded-bl-2xl" />
            <div className="absolute bottom-8 right-8 w-12 h-12 border-b border-r border-zinc-700 rounded-br-2xl" />
          </div>
        </section>

        {/* Combined Live Streams & Surveillance Section - Command Center Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Side: Surveillance Grid (5 columns wide) */}
          <section className="lg:col-span-5 space-y-4 bg-zinc-900/20 rounded-2xl border border-zinc-800/50 p-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-3">
                <Maximize2 size={14} className="text-zinc-500 cursor-pointer hover:text-white transition-colors" />
                <h2 className="text-sm font-black text-zinc-100 uppercase tracking-widest">كاميرات مباشرة</h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="px-2 py-0.5 bg-rose-600 rounded text-[8px] font-black text-white animate-pulse">IRAN ATTACKS</div>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              {['الكل', 'الشرق الأوسط', 'أوروبا', 'الأمريكتان', 'آسيا'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSurveillanceCategory(cat)}
                  className={`px-3 py-1 rounded text-[9px] font-bold border transition-all whitespace-nowrap ${
                    surveillanceCategory === cat 
                    ? 'bg-zinc-800 border-zinc-600 text-white' 
                    : 'bg-transparent border-zinc-800 text-zinc-500 hover:border-zinc-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SURVEILLANCE_CHANNELS.map(cam => (
                <div key={cam.id} className="aspect-video bg-black rounded-lg overflow-hidden border border-zinc-800 shadow-lg relative group">
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${cam.id}?autoplay=0&mute=1&controls=0&vq=hd720&rel=0`}
                    title={cam.name}
                    className="w-full h-full opacity-60 group-hover:opacity-100 transition-all duration-700 border-none scale-105 group-hover:scale-100"
                  />
                  
                  {/* Tactical HUD Overlay */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] z-10 opacity-30" />
                    <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t border-l border-cyan-500/40" />
                    <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t border-r border-cyan-500/40" />
                    <div className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b border-l border-cyan-500/40" />
                    <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b border-r border-cyan-500/40" />
                    
                    <div className="absolute top-2 left-2 flex items-center gap-1">
                      <div className="w-1 h-1 bg-rose-600 rounded-full animate-pulse" />
                      <span className="text-[6px] font-mono text-rose-500 font-bold tracking-tighter">LIVE</span>
                    </div>
                  </div>

                  <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-black/80 backdrop-blur-md rounded border border-white/10 flex items-center gap-1 z-20">
                    <span className="text-[7px] font-black text-zinc-100 uppercase tracking-widest">
                      {cam.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Right Side: Large News Player (7 columns wide) */}
          <section className="lg:col-span-7 space-y-4 bg-zinc-900/20 rounded-2xl border border-zinc-800/50 p-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-4">
                <Maximize2 size={14} className="text-zinc-500 cursor-pointer hover:text-white transition-colors" />
                <VolumeX size={14} className="text-zinc-500 cursor-pointer hover:text-white transition-colors" />
                <div className="flex items-center gap-2 px-3 py-0.5 bg-zinc-800/50 rounded-full border border-white/5">
                  <span className="text-[9px] font-black text-zinc-100 uppercase tracking-widest">LIVE</span>
                  <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-black text-zinc-100 uppercase tracking-widest">أخبار مباشرة</h2>
                <Settings size={14} className="text-zinc-500 cursor-pointer hover:text-white transition-colors" />
              </div>
            </div>

            {/* Channel Selection Bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              {NEWS_CHANNELS.map(channel => (
                <button
                  key={channel.id}
                  onClick={() => setSelectedNewsChannel(channel.id)}
                  className={`px-3 py-1.5 rounded text-[9px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${
                    selectedNewsChannel === channel.id 
                    ? 'bg-rose-600 border-rose-500 text-white shadow-[0_0_15px_rgba(225,29,72,0.3)]' 
                    : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {channel.name}
                </button>
              ))}
            </div>

            <div className="aspect-video bg-black rounded-xl overflow-hidden border border-zinc-800 shadow-2xl relative group">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${selectedNewsChannel}?autoplay=0&mute=1&controls=1&vq=hd1080&rel=0`}
                title="Live News Feed"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                className="w-full h-full opacity-90 group-hover:opacity-100 transition-opacity duration-500 border-none"
              />
              
              {/* Overlay Info */}
              <div className="absolute bottom-4 left-4 p-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/5 pointer-events-none">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-600/20 rounded-lg flex items-center justify-center border border-rose-500/30">
                    <Radio size={16} className="text-rose-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-white uppercase tracking-widest">
                      {NEWS_CHANNELS.find(c => c.id === selectedNewsChannel)?.name}
                    </p>
                    <p className="text-[8px] text-zinc-400 font-mono uppercase">بث_عالي_الدقة_مستقر</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Section 3: Strategic Asset Prices */}
        <section className="space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-black text-rose-500 uppercase tracking-widest">أسعار الأصول الاستراتيجية</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <TradingViewWidget symbol="FX_IDC:XAUUSD" title="الذهب" icon={<Coins className="text-yellow-500/80" />} />
            <TradingViewWidget symbol="TVC:USOIL" title="النفط" icon={<Droplets className="text-cyan-400" />} />
            <TradingViewWidget symbol="BINANCE:BTCUSDT" title="البتكوين" icon={<Bitcoin className="text-orange-500/80" />} />
            <TradingViewWidget symbol="FX_IDC:XAGUSD" title="الفضة" icon={<Coins className="text-zinc-400" />} />
            <TradingViewWidget symbol="TVC:UKOIL" title="برنت" icon={<Droplets className="text-blue-400" />} />
          </div>
        </section>



        {/* Section 4: News Radar */}
        <section className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-black text-rose-500 uppercase tracking-widest">رادار رصد اخبار</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Analysis */}
            <div className="bg-zinc-900/40 backdrop-blur-md rounded-3xl p-8 border border-zinc-800 shadow-2xl flex flex-col gap-6 relative overflow-hidden group">
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                   style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
              
              <div className="flex justify-between items-center relative z-10">
                <div className="flex items-center gap-3">
                  <AlertTriangle size={24} className="text-cyan-500" />
                  <h3 className="text-xl font-black uppercase text-zinc-100 tracking-tight">هنا عرض نتائج تحليل مخاطر لائحة منطق شراع</h3>
                </div>
              </div>
              
              <div className="space-y-4 text-zinc-300 font-medium leading-relaxed flex-grow relative z-10" dir="rtl">
                {radarData ? (
                  <>
                    <div className="bg-black/40 p-4 rounded-xl border border-cyan-500/20 font-mono text-sm">
                      <p className="text-zinc-100 leading-relaxed text-sm">{radarData.summary}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {radarData.riskScores.map((item, idx) => (
                        <div key={idx} className="bg-black/20 p-2 rounded-lg border border-white/5 space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">
                              {item.category}
                            </span>
                            <span className="text-[9px] font-mono font-bold text-cyan-400">{item.score}%</span>
                          </div>
                          <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${item.score}%` }} className="h-full bg-cyan-500" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full opacity-40 gap-4">
                    <p className="text-xs font-bold text-cyan-500">بانتظار نتائج تحليل الرادار...</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Radar Visual & News */}
            <div className="bg-zinc-900/40 backdrop-blur-md rounded-3xl p-8 border border-zinc-800 shadow-2xl flex flex-col gap-6 relative overflow-hidden group">
              <div className="flex justify-between items-center relative z-10">
                <h3 className="text-xl font-black uppercase text-zinc-100 tracking-tight">عرض اخبار التي يلتقطها الضرا هنا</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => setIsRadarActive(!isRadarActive)} className={`p-2 rounded-lg border transition-all ${isRadarActive ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/20 border-rose-500/30 text-rose-400'}`}>
                    <Power size={14} />
                  </button>
                  <button onClick={handleRadarScan} disabled={isScanning || !isRadarActive} className="p-2 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded-lg disabled:opacity-50">
                    {isScanning ? <Loader2 className="animate-spin" size={14} /> : <Zap size={14} />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col lg:flex-row items-center gap-6 flex-grow relative z-10">
                <div className="shrink-0">
                  <NewsRadar isScanning={isScanning} isActive={isRadarActive} />
                </div>
                <div className="flex-grow space-y-2 overflow-y-auto custom-scrollbar max-h-[300px] w-full">
                  <AnimatePresence mode="popLayout">
                    {radarData?.capturedNews.map((news, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="bg-black/20 p-2 rounded border border-white/5 text-[11px] text-zinc-300" dir="rtl">
                        {news.title}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Country Instability */}
        <section className="space-y-6 pb-12">
          <div className="text-center">
            <h2 className="text-2xl font-black text-rose-500 uppercase tracking-widest">عدم استقرار الدول</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-zinc-900/40 backdrop-blur-md rounded-3xl p-8 border border-zinc-800 shadow-2xl min-h-[300px]">
              <h3 className="text-lg font-black text-zinc-100 mb-4">هنا تعرض دول التي عندها عدم استقر ر بي دراجة من منخفض الى متوسط الى اخطر</h3>
              <p className="text-sm text-zinc-400 leading-relaxed" dir="rtl">
                يتم تحديث البيانات بناءً على التحليلات الجيوسياسية المستمرة لرصد بؤر التوتر العالمي.
              </p>
              <div className="mt-6 space-y-4">
                {['الشرق الأوسط', 'أوروبا الشرقية', 'جنوب شرق آسيا'].map(region => (
                  <div key={region} className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-white/5">
                    <span className="text-sm font-bold">{region}</span>
                    <span className="text-[10px] px-2 py-1 bg-rose-500/20 text-rose-500 rounded border border-rose-500/30">حرج</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-zinc-900/40 backdrop-blur-md rounded-3xl p-8 border border-zinc-800 shadow-2xl min-h-[300px] flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-zinc-700 flex items-center justify-center mb-4">
                <Zap size={32} className="text-zinc-700" />
              </div>
              <p className="text-zinc-500 font-bold italic text-sm tracking-widest uppercase">
                هنا تقوم بي وضع شيء الى مستقبل نقرر
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-zinc-900/50 border-t border-zinc-800 py-8 px-6 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_8px_#06b6d4]" />
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">System Status: Operational</span>
          </div>
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest" dir="rtl">
            غرفة العمليات المركزية © {new Date().getFullYear()} - بروتوكول حماية البيانات نشط
          </p>
          <div className="flex gap-4">
            <button className="p-2 hover:bg-cyan-500/10 rounded-lg transition-all text-zinc-500 hover:text-cyan-400 border border-transparent hover:border-cyan-500/20">
              <Globe size={16} />
            </button>
            <button className="p-2 hover:bg-cyan-500/10 rounded-lg transition-all text-zinc-500 hover:text-cyan-400 border border-transparent hover:border-cyan-500/20">
              <ExternalLink size={16} />
            </button>
          </div>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
        
        body {
          font-family: 'Inter', sans-serif;
          background-color: #000;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(6, 182, 212, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(6, 182, 212, 0.4);
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}


