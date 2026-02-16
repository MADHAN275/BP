import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context';
import { Card, Button } from '../components/UI';
import { cn } from '../utils/cn';
import { 
  Brain, 
  Activity, 
  Wind, 
  Cigarette, 
  Wine, 
  Moon, 
  ChevronLeft, 
  ChevronRight,
  ClipboardCheck
} from 'lucide-react';

const LifestyleAssessment: React.FC = () => {
  const { patientData, setPatientData, setStep } = useApp();

  const questions = [
    { 
      key: 'stress', 
      label: 'Stress Level', 
      options: ['Low', 'High'], 
      icon: Brain,
      desc: 'Frequent high-stress situations can impact BPV.'
    },
    { 
      key: 'activity', 
      label: 'Physical Activity', 
      options: ['High', 'Low'], 
      icon: Activity,
      desc: 'Regular exercise helps stabilize autonomic regulation.'
    },
    { 
      key: 'salt', 
      label: 'Salt Intake', 
      options: ['Low', 'High'], 
      icon: Wind,
      desc: 'Excess sodium is linked to increased blood pressure.'
    },
    { 
      key: 'tobacco', 
      label: 'Tobacco Use', 
      options: ['No', 'Yes'], 
      icon: Cigarette,
      desc: 'Nicotine causes immediate cardiovascular strain.'
    },
    { 
      key: 'alcohol', 
      label: 'Alcohol Consumption', 
      options: ['No', 'Yes'], 
      icon: Wine,
      desc: 'Frequent consumption increases variability risk.'
    },
    { 
      key: 'sleep', 
      label: 'Sleep Quality', 
      options: ['Good', 'Bad'], 
      icon: Moon,
      desc: 'Poor sleep disrupts the circadian rhythm of BP.'
    },
  ];

  const updateLifestyle = (key: string, value: string) => {
    setPatientData(prev => ({
      ...prev,
      lifestyle: { ...prev.lifestyle, [key]: value }
    }));
  };

  const completion = useMemo(() => {
    // In this simplified version, they always have a default value, 
    // but in a real app we might start with nulls.
    return 100; 
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <section className="text-center space-y-4">
        <h2 className="text-4xl font-bold text-medical-dark">Lifestyle Assessment</h2>
        <p className="text-slate-500 max-w-xl mx-auto">
          Identify environmental and behavioral factors that contribute to blood pressure variability indices.
        </p>
        
        <div className="relative pt-8">
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${completion}%` }}
              className="h-full bg-gradient-to-r from-medical-primary to-medical-accent"
            />
          </div>
          <div className="mt-2 text-sm font-semibold text-medical-primary flex justify-between">
            <span>Progress</span>
            <span>{completion}% Complete</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {questions.map((q, i) => (
          <Card key={q.key} delay={i * 0.1} className="relative group overflow-hidden">
            <div className="flex gap-4 items-start relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-medical-primary/10 flex items-center justify-center text-medical-primary flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <q.icon size={24} className={cn(q.key === 'stress' && 'animate-pulse')} />
              </div>
              <div className="space-y-4 flex-1">
                <div>
                  <h3 className="font-bold text-lg text-medical-dark">{q.label}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{q.desc}</p>
                </div>
                
                <div className="flex p-1 bg-slate-50 rounded-xl">
                  {q.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => updateLifestyle(q.key, opt)}
                      className={cn(
                        "flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-all duration-300",
                        (patientData.lifestyle[q.key as keyof typeof patientData.lifestyle]) === opt 
                          ? "bg-white text-medical-primary shadow-md scale-100" 
                          : "text-slate-400 hover:text-slate-600"
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Subtle background icon */}
            <div className="absolute -bottom-4 -right-4 opacity-[0.03] rotate-12 group-hover:rotate-0 transition-transform duration-700">
              <q.icon size={120} />
            </div>
          </Card>
        ))}
      </div>

      <Card className="bg-medical-dark/5 border-none shadow-none text-center py-12">
        <div className="w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center text-medical-primary mx-auto mb-6">
          <ClipboardCheck size={32} />
        </div>
        <h3 className="text-xl font-bold text-medical-dark mb-2">Final Step</h3>
        <p className="text-slate-500 mb-8">Click below to compute the integrated clinical risk score.</p>
        
        <div className="flex justify-between max-w-md mx-auto">
          <Button variant="outline" onClick={() => setStep(1)} className="group">
            <ChevronLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Data
          </Button>
          <Button size="lg" onClick={() => setStep(3)} className="group">
            Calculate Results
            <ChevronRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default LifestyleAssessment;
