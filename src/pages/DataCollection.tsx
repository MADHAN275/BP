import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
  type ChartData
} from 'chart.js';
import { useApp, type Reading } from '../context';
import { Card, Button, Input } from '../components/UI';
import { cn } from '../utils/cn';
import { 
  User, 
  Activity, 
  Plus, 
  Trash2, 
  ChevronRight, 
  HeartPulse
} from 'lucide-react';
import { format } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const BPMonitor = ({ data }: { data: ChartData<'line'> }) => {
  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Cleaner look
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#fff',
        bodyColor: '#94a3b8',
        padding: 16,
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        cornerRadius: 12,
        displayColors: false,
      }
    },
    scales: {
      y: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#64748b', font: { family: 'Inter' } },
        border: { display: false }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { family: 'Inter' } },
        border: { display: false }
      }
    },
    elements: {
      line: {
        tension: 0.4 // Smooth curves
      },
      point: {
        radius: 4,
        hoverRadius: 6
      }
    }
  };

  return (
    <div className="relative h-[300px] w-full bg-slate-900/50 rounded-2xl p-4 border border-white/5 shadow-inner">
      <div className="absolute top-4 left-4 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Live Monitor</span>
      </div>
      {data.labels && data.labels.length > 0 ? (
        <Line data={data} options={chartOptions} />
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4">
          <Activity size={48} className="opacity-20" />
          <p className="font-mono text-sm">AWAITING SIGNAL...</p>
        </div>
      )}
    </div>
  );
}

const DataCollection: React.FC = () => {
  const { patientData, setPatientData, setStep } = useApp();
  const [newReading, setNewReading] = useState({ sbp: '', dbp: '', date: format(new Date(), 'yyyy-MM-dd') });

  const addReading = () => {
    if (!newReading.sbp || !newReading.dbp) return;
    const reading: Reading = {
      id: Math.random().toString(36).substr(2, 9),
      date: newReading.date,
      sbp: parseInt(newReading.sbp),
      dbp: parseInt(newReading.dbp),
    };
    setPatientData(prev => ({ ...prev, readings: [...prev.readings, reading] }));
    setNewReading({ ...newReading, sbp: '', dbp: '' });
  };

  const removeReading = (id: string) => {
    setPatientData(prev => ({ ...prev, readings: prev.readings.filter(r => r.id !== id) }));
  };

  const stats = useMemo(() => {
    const sbps = patientData.readings.map(r => r.sbp);
    const dbps = patientData.readings.map(r => r.dbp);

    if (sbps.length === 0) return { 
      meanSbp: 0, sdSbp: 0, cvSbp: 0, 
      meanDbp: 0, sdDbp: 0, cvDbp: 0,
      status: 'N/A', color: 'slate' 
    };

    const meanSbp = sbps.reduce((a, b) => a + b, 0) / sbps.length;
    const varianceSbp = sbps.reduce((a, b) => a + Math.pow(b - meanSbp, 2), 0) / sbps.length;
    const sdSbp = Math.sqrt(varianceSbp);
    const cvSbp = (sdSbp / meanSbp) * 100;

    const meanDbp = dbps.reduce((a, b) => a + b, 0) / dbps.length;
    const varianceDbp = dbps.reduce((a, b) => a + Math.pow(b - meanDbp, 2), 0) / dbps.length;
    const sdDbp = Math.sqrt(varianceDbp);
    const cvDbp = (sdDbp / meanDbp) * 100;

    let status = 'Low';
    let color = 'emerald';
    if (sdSbp > 15) { 
      status = 'High';
      color = 'rose';
    } else if (sdSbp >= 10) {
      status = 'Moderate';
      color = 'amber';
    }

    return { 
      meanSbp: meanSbp.toFixed(1), 
      sdSbp: sdSbp.toFixed(1), 
      cvSbp: cvSbp.toFixed(1), 
      meanDbp: meanDbp.toFixed(1),
      sdDbp: sdDbp.toFixed(1),
      cvDbp: cvDbp.toFixed(1),
      status, 
      color 
    };
  }, [patientData.readings]);

  const chartData = {
    labels: patientData.readings.map((_, i) => `R${i + 1}`),
    datasets: [
      {
        label: 'SBP',
        data: patientData.readings.map(r => r.sbp),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'DBP',
        data: patientData.readings.map(r => r.dbp),
        borderColor: '#a855f7',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        tension: 0.4,
        fill: true,
      }
    ]
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* LEFT: Command Center */}
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-full lg:w-1/3 flex flex-col gap-6"
      >
        <Card className="flex-1 bg-slate-900/80 border-slate-700/50">
          <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
            <User className="text-blue-400" size={20} />
            <h2 className="text-lg font-bold text-white">Patient Profile</h2>
          </div>
          
          <div className="space-y-5">
            <Input 
              label="Patient ID" 
              placeholder="e.g. PX-8842" 
              value={patientData.id}
              onChange={(e) => setPatientData({ ...patientData, id: e.target.value })}
            />
            <div className="flex gap-4">
              <div className="flex-1">
                <Input 
                  label="Age" 
                  type="number" 
                  placeholder="--"
                  value={patientData.age}
                  onChange={(e) => setPatientData({ ...patientData, age: e.target.value })}
                />
              </div>
              <div className="flex-1 space-y-2 group">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Sex</label>
                <select 
                  className="w-full bg-slate-950/50 border border-slate-700 rounded-xl py-3 px-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                  value={patientData.sex}
                  onChange={(e) => setPatientData({ ...patientData, sex: e.target.value })}
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-white/10">
            <div className="flex items-center gap-2 mb-6">
              <Plus className="text-emerald-400" size={20} />
              <h2 className="text-lg font-bold text-white">New Reading</h2>
            </div>
            
            <div className="space-y-5">
              <Input 
                label="Date" 
                type="date" 
                value={newReading.date}
                onChange={(e) => setNewReading({ ...newReading, date: e.target.value })}
              />
              <div className="flex gap-4">
                <Input 
                  label="SBP" 
                  type="number" 
                  placeholder="120"
                  className="text-blue-400 font-bold"
                  value={newReading.sbp}
                  onChange={(e) => setNewReading({ ...newReading, sbp: e.target.value })}
                />
                <Input 
                  label="DBP" 
                  type="number" 
                  placeholder="80"
                  className="text-purple-400 font-bold"
                  value={newReading.dbp}
                  onChange={(e) => setNewReading({ ...newReading, dbp: e.target.value })}
                />
              </div>
              <Button 
                variant="primary" 
                className="w-full mt-4 h-12 text-lg shadow-blue-900/20"
                onClick={addReading}
              >
                Capture Data
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* RIGHT: Live Monitoring Dashboard */}
      <motion.div 
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full lg:w-2/3 flex flex-col gap-6"
      >
        {/* Top Stats Row - Floating Glass Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 bg-blue-500/10 border-blue-500/20">
            <div className="text-xs text-blue-300 font-mono uppercase">Mean SBP</div>
            <div className="text-2xl lg:text-3xl font-black text-white mt-1">{stats.meanSbp}</div>
            <div className="text-[10px] text-blue-400/60">mmHg</div>
          </Card>
          <Card className="p-4 bg-purple-500/10 border-purple-500/20">
            <div className="text-xs text-purple-300 font-mono uppercase">Mean DBP</div>
            <div className="text-2xl lg:text-3xl font-black text-white mt-1">{stats.meanDbp}</div>
            <div className="text-[10px] text-purple-400/60">mmHg</div>
          </Card>
          <Card className="p-4 bg-emerald-500/10 border-emerald-500/20">
            <div className="text-xs text-emerald-300 font-mono uppercase">Var. Index</div>
            <div className="text-2xl lg:text-3xl font-black text-white mt-1">{stats.sdSbp}</div>
            <div className="text-[10px] text-emerald-400/60">SD Score</div>
          </Card>
          <Card className={cn(
            "p-4 border",
            stats.color === 'rose' ? "bg-red-500/20 border-red-500/30" : 
            stats.color === 'amber' ? "bg-amber-500/20 border-amber-500/30" : 
            "bg-emerald-500/20 border-emerald-500/30"
          )}>
            <div className="text-xs text-slate-300 font-mono uppercase">Risk Status</div>
            <div className={cn(
              "text-xl lg:text-2xl font-black mt-2 uppercase tracking-tight",
              stats.color === 'rose' ? "text-red-400" : 
              stats.color === 'amber' ? "text-amber-400" : 
              "text-emerald-400"
            )}>{stats.status}</div>
          </Card>
        </div>

        {/* Main Chart Area */}
        <Card className="flex-1 min-h-[350px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <HeartPulse className="text-rose-500" size={24} />
              <h3 className="text-xl font-bold text-white">Variability Trends</h3>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-1 text-xs text-blue-400">
                <div className="w-2 h-2 rounded-full bg-blue-500" /> SBP
              </div>
              <div className="flex items-center gap-1 text-xs text-purple-400">
                <div className="w-2 h-2 rounded-full bg-purple-500" /> DBP
              </div>
            </div>
          </div>
          <BPMonitor data={chartData} />
        </Card>

        {/* Recent Readings Strip */}
        <div className="h-32 overflow-hidden relative">
          <div className="flex gap-4 overflow-x-auto pb-4 px-1 absolute inset-0">
            {patientData.readings.length === 0 && (
              <div className="w-full flex items-center justify-center text-slate-500 text-sm italic border border-dashed border-slate-700 rounded-xl">
                Readings will appear here...
              </div>
            )}
            {patientData.readings.slice().reverse().map((r) => (
              <motion.div 
                key={r.id}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex-shrink-0 w-32 bg-slate-800/50 border border-white/5 rounded-xl p-3 flex flex-col justify-between group hover:border-blue-500/30 transition-colors cursor-default"
              >
                <div className="text-[10px] text-slate-500 font-mono">{format(new Date(r.date), 'MM/dd')}</div>
                <div className="flex items-end gap-1">
                  <span className="text-xl font-bold text-white">{r.sbp}</span>
                  <span className="text-xs text-slate-400 mb-1">/</span>
                  <span className="text-sm font-bold text-slate-300 mb-1">{r.dbp}</span>
                </div>
                <button 
                  onClick={() => removeReading(r.id)}
                  className="self-end p-1 text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="flex justify-end mt-auto">
          <Button 
            variant="secondary"
            size="lg"
            className="w-full lg:w-auto shadow-purple-900/20"
            disabled={patientData.readings.length < 3}
            onClick={() => setStep(2)}
          >
            Proceed to Assessment <ChevronRight className="ml-2" size={20} />
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default DataCollection;
