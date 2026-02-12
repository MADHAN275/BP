import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  Filler
} from 'chart.js';
import { useApp, type Reading } from '../context/AppContext';
import { Card, Button, Input, cn } from '../components/UI';
import { 
  User, 
  Calendar, 
  Activity, 
  Plus, 
  Trash2, 
  ChevronRight, 
  Info,
  ArrowUpRight,
  TrendingUp,
  Quote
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

const BPMonitorIllustration = () => (
  <div className="relative w-full py-8 overflow-hidden" style={{ perspective: '1000px' }}>
    <motion.div 
      className="relative w-64 h-64 mx-auto"
      animate={{ 
        rotateY: [0, 10, 0, -10, 0],
        y: [0, -10, 0]
      }}
      transition={{ 
        duration: 6, 
        repeat: Infinity, 
        ease: "easeInOut" 
      }}
    >
      <div className="absolute inset-0 bg-medical-primary/20 rounded-3xl blur-2xl transform rotate-12" />
      <div className="relative w-full h-full bg-white dark:bg-slate-800 rounded-3xl border-4 border-medical-primary shadow-2xl flex flex-col p-4 overflow-hidden">
        <div className="h-2/3 bg-slate-900 rounded-xl mb-4 p-4 flex flex-col justify-center items-center">
          <motion.div 
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="text-medical-accent font-mono text-4xl font-black"
          >
            120/80
          </motion.div>
          <div className="text-emerald-500 font-mono text-xs mt-2 uppercase tracking-tighter">Pulse: 72 BPM</div>
          <svg className="w-full h-12 mt-4" viewBox="0 0 100 20">
            <motion.path
              d="M0 10 L30 10 L35 0 L45 20 L50 10 L100 10"
              fill="none"
              stroke="#1E88E5"
              strokeWidth="2"
              animate={{ pathOffset: [0, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              strokeDasharray="100"
            />
          </svg>
        </div>
        <div className="flex-1 flex gap-2">
          <div className="w-8 h-8 rounded-full bg-medical-primary/20" />
          <div className="flex-1 space-y-2">
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded" />
            <div className="h-2 w-2/3 bg-slate-100 dark:bg-slate-700 rounded" />
          </div>
        </div>
      </div>
    </motion.div>
  </div>
);

const TestimonialSection = () => {
  const testimonials = [
    { name: "Dr. Sarah Chen", role: "Cardiologist", text: "VariaPulse has revolutionized how we assess autonomic regulation in our clinical practice." },
    { name: "James Wilson", role: "Patient", text: "The insights provided helped me understand the impact of stress on my blood pressure." }
  ];
  
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex(prev => (prev + 1) % testimonials.length), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Card className="bg-medical-dark text-white border-none mt-16 p-12 overflow-hidden relative">
      <Quote className="absolute top-8 left-8 text-white/10 w-24 h-24" />
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          className="text-center relative z-10"
        >
          <p className="text-xl md:text-2xl font-medium italic mb-6 leading-relaxed">
            "{testimonials[index].text}"
          </p>
          <div className="font-bold text-medical-accent">{testimonials[index].name}</div>
          <div className="text-white/60 text-sm">{testimonials[index].role}</div>
        </motion.div>
      </AnimatePresence>
    </Card>
  );
};

// Need to import useEffect for testimonial timer
import { useEffect } from 'react';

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
    if (sbps.length === 0) return { mean: 0, sd: 0, cv: 0, status: 'N/A', color: 'slate' };

    const mean = sbps.reduce((a, b) => a + b, 0) / sbps.length;
    const variance = sbps.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / sbps.length;
    const sd = Math.sqrt(variance);
    const cv = (sd / mean) * 100;

    let status = 'Low';
    let color = 'emerald';
    if (sd > 15) {
      status = 'High';
      color = 'rose';
    } else if (sd >= 10) {
      status = 'Moderate';
      color = 'amber';
    }

    return { mean: mean.toFixed(1), sd: sd.toFixed(1), cv: cv.toFixed(1), status, color };
  }, [patientData.readings]);

  const chartData = {
    labels: patientData.readings.map((_, i) => `Reading ${i + 1}`),
    datasets: [
      {
        label: 'Systolic (SBP)',
        data: patientData.readings.map(r => r.sbp),
        borderColor: '#1E88E5',
        backgroundColor: 'rgba(30, 136, 229, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#1E88E5',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
      {
        label: 'Diastolic (DBP)',
        data: patientData.readings.map(r => r.dbp),
        borderColor: '#00BCD4',
        backgroundColor: 'rgba(0, 188, 212, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#00BCD4',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      }
    ]
  };

  const chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    resizeDelay: 200, // Debounce resize to prevent infinite scaling loops
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          font: { family: 'Inter', weight: '600', size: 12 }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#0A4D8C',
        bodyColor: '#334155',
        padding: 12,
        borderColor: '#e2e8f0',
        borderWidth: 1,
        usePointStyle: true,
        boxPadding: 4
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: { font: { family: 'Inter' } }
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Inter' } }
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart'
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative py-12 text-center overflow-hidden">
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-medical-primary/10 text-medical-primary font-semibold text-sm mb-6"
          >
            <Activity size={16} className="animate-heartbeat" />
            Real-time Clinical Analysis
          </motion.div>
          <h2 className="text-4xl md:text-6xl font-bold text-medical-dark dark:text-white mb-6 leading-tight">
            Blood Pressure <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-medical-primary to-medical-accent">Variability Analysis</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto mb-12">
            Comprehensive clinical tool for assessing BPV indices and identifying cardiovascular risks through multiple reading analysis.
          </p>
          <BPMonitorIllustration />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input Forms */}
        <div className="lg:col-span-4 space-y-8">
          <Card>
            <h3 className="text-xl font-bold text-medical-dark dark:text-white mb-6 flex items-center gap-2">
              <User size={20} className="text-medical-primary" />
              Patient Profile
            </h3>
            <div className="space-y-4">
              <Input 
                label="Patient ID" 
                placeholder="BP-XXXX" 
                icon={User}
                value={patientData.id}
                onChange={(e) => setPatientData({ ...patientData, id: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Age" 
                  type="number" 
                  placeholder="45"
                  value={patientData.age}
                  onChange={(e) => setPatientData({ ...patientData, age: e.target.value })}
                />
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 ml-1">Sex</label>
                  <select 
                    className="w-full bg-white/50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 transition-all focus:ring-2 focus:ring-medical-primary/20 focus:outline-none dark:text-white"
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
          </Card>

          <Card delay={0.1}>
            <h3 className="text-xl font-bold text-medical-dark dark:text-white mb-6 flex items-center gap-2">
              <Plus size={20} className="text-medical-primary" />
              Add BP Reading
            </h3>
            <div className="space-y-4">
              <Input 
                label="Reading Date" 
                type="date" 
                icon={Calendar}
                value={newReading.date}
                onChange={(e) => setNewReading({ ...newReading, date: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Systolic (SBP)" 
                  type="number" 
                  placeholder="120"
                  value={newReading.sbp}
                  onChange={(e) => setNewReading({ ...newReading, sbp: e.target.value })}
                />
                <Input 
                  label="Diastolic (DBP)" 
                  type="number" 
                  placeholder="80"
                  value={newReading.dbp}
                  onChange={(e) => setNewReading({ ...newReading, dbp: e.target.value })}
                />
              </div>
              <Button className="w-full mt-2" onClick={addReading}>
                Add Reading
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column: Data Visualization & Stats */}
        <div className="lg:col-span-8 space-y-8">
          {/* Real-time Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'Mean SBP', value: stats.mean, suffix: 'mmHg', icon: Activity },
              { label: 'Std. Deviation', value: stats.sd, suffix: 'mmHg', icon: TrendingUp },
              { label: 'Coeff. Var.', value: stats.cv, suffix: '%', icon: ArrowUpRight },
              { label: 'Risk Status', value: stats.status, badge: true, icon: Info },
            ].map((item, i) => (
              <Card key={i} className="p-4 md:p-4 text-center group hover:scale-[1.02] transition-transform" delay={i * 0.1}>
                <div className="flex justify-center mb-2">
                  <div className="w-10 h-10 rounded-full bg-medical-primary/10 flex items-center justify-center text-medical-primary">
                    <item.icon size={20} />
                  </div>
                </div>
                <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{item.label}</div>
                <div className={cn(
                  "text-2xl font-bold mt-1",
                  item.badge && stats.color === 'emerald' && "text-emerald-600",
                  item.badge && stats.color === 'amber' && "text-amber-500",
                  item.badge && stats.color === 'rose' && "text-rose-600",
                  !item.badge && "text-medical-dark dark:text-white"
                )}>
                  {item.value}{!item.badge && <span className="text-sm font-normal text-slate-400 ml-1">{item.suffix}</span>}
                </div>
              </Card>
            ))}
          </div>

          <Card delay={0.2} className="flex flex-col">
            <h3 className="text-xl font-bold text-medical-dark dark:text-white mb-6">BP Trends Visualization</h3>
            <div className="relative h-[400px] w-full overflow-hidden">
              {patientData.readings.length > 0 ? (
                <Line data={chartData} options={chartOptions} />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-4 opacity-50">
                  <Activity size={48} />
                  <p>No reading data available to display</p>
                </div>
              )}
            </div>
          </Card>

          <Card delay={0.3}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-medical-dark dark:text-white">Recorded Readings</h3>
              <span className="text-sm font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                {patientData.readings.length} readings
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-slate-100 dark:border-slate-800">
                    <th className="pb-4 font-semibold text-slate-500 text-sm">Date</th>
                    <th className="pb-4 font-semibold text-slate-500 text-sm">SBP</th>
                    <th className="pb-4 font-semibold text-slate-500 text-sm">DBP</th>
                    <th className="pb-4 font-semibold text-slate-500 text-sm">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  <AnimatePresence>
                    {patientData.readings.map((reading) => (
                      <motion.tr 
                        key={reading.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="group"
                      >
                        <td className="py-4 text-slate-700 dark:text-slate-300 font-medium">{format(new Date(reading.date), 'MMM dd, yyyy')}</td>
                        <td className="py-4 font-bold text-medical-primary">{reading.sbp}</td>
                        <td className="py-4 font-bold text-medical-accent">{reading.dbp}</td>
                        <td className="py-4">
                          <button 
                            onClick={() => removeReading(reading.id)}
                            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all rounded-lg"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {patientData.readings.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400 italic">No readings added yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button 
              size="lg" 
              className="group" 
              disabled={patientData.readings.length < 3}
              onClick={() => setStep(2)}
            >
              Lifestyle Assessment
              <ChevronRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>
      </div>
      
      <TestimonialSection />
    </div>
  );
};

export default DataCollection;