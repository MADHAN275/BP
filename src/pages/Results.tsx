import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context';
import { Card, Button } from '../components/UI';
import { cn } from '../utils/cn';
import { ChevronLeft, Download, RotateCcw, ShieldCheck, AlertTriangle, CheckCircle2, FileText, Activity, Heart, Info, MessageSquare } from 'lucide-react';
import jsPDF from 'jspdf';

const Results: React.FC = () => {
  const { patientData, resetData, setStep } = useApp();

  const results = useMemo(() => {
    const sbps = patientData.readings.map(r => r.sbp);
    const mean = sbps.reduce((a, b) => a + b, 0) / sbps.length;
    const variance = sbps.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / sbps.length;
    const sd = Math.sqrt(variance);
    
    // BP Variability Score (0-2)
    let bpvScore = 0;
    if (sd > 15) bpvScore = 2;
    else if (sd >= 10) bpvScore = 1;

    // Lifestyle Risk Score (0-6)
    let lifestyleScore = 0;
    const l = patientData.lifestyle;
    if (l.stress === 'High') lifestyleScore++;
    if (l.activity === 'Low') lifestyleScore++;
    if (l.salt === 'High') lifestyleScore++;
    if (l.tobacco === 'Yes') lifestyleScore++;
    if (l.alcohol === 'Yes') lifestyleScore++;
    if (l.sleep === 'Bad') lifestyleScore++;

    const totalRisk = (bpvScore * 3) + lifestyleScore; // Weighted total (0-12)
    
    let classification = 'Low';
    let color = 'emerald';
    if (totalRisk > 8) {
      classification = 'High';
      color = 'rose';
    } else if (totalRisk > 4) {
      classification = 'Moderate';
      color = 'amber';
    }

    return { sd, bpvScore, lifestyleScore, totalRisk, classification, color, mean };
  }, [patientData]);

  const getLifeAssessment = (totalRisk: number, bpvScore: number, lifestyleScore: number) => {
    const assessment: string[] = [];
    const l = patientData.lifestyle; // Access patientData for more specific lifestyle feedback

    if (totalRisk <= 4) {
      assessment.push("Your overall blood pressure variability and lifestyle risk are commendably low. This indicates a healthy and well-regulated cardiovascular system. Continue your current practices to maintain this excellent state.");
      if (bpvScore === 0) assessment.push("Your blood pressure readings show remarkable stability, reflecting optimal autonomic nervous system function. This is a strong indicator of good cardiovascular resilience.");
      if (lifestyleScore === 0) assessment.push("Your lifestyle choices are highly supportive of cardiovascular health. Maintaining balanced nutrition, regular activity, and effective stress management are key to long-term well-being.");
    } else if (totalRisk <= 8) {
      assessment.push("Your assessment indicates moderate areas for improvement in both blood pressure variability and lifestyle. While not critically high, addressing these factors proactively can significantly reduce future cardiovascular risks and enhance overall health.");
      if (bpvScore > 0) assessment.push("There is some variability in your blood pressure readings, suggesting your cardiovascular system might be reacting to internal or external stressors. Consistent daily monitoring can help identify specific patterns or triggers.");
      if (lifestyleScore > 2) {
        assessment.push("Several lifestyle factors are contributing to a moderate risk profile. Focusing on targeted changes in these areas can yield significant health benefits.");
        if (l.stress === 'High') assessment.push("High stress levels are noted. Consider incorporating daily stress-reduction techniques such as mindfulness, meditation, deep breathing exercises, or gentle yoga. Regular breaks and leisure activities are also crucial.");
        if (l.activity === 'Low') assessment.push("Your physical activity level is low. Aim for at least 150 minutes of moderate-intensity aerobic exercise per week, such such as brisk walking, cycling, or swimming. Even short bursts of activity are beneficial.");
        if (l.salt === 'High') assessment.push("High salt intake can impact blood pressure. Focus on reducing processed foods, cooking at home with fresh ingredients, and using herbs and spices instead of salt for flavor.");
        if (l.sleep === 'Bad') assessment.push("Poor sleep quality affects BP regulation. Establish a consistent sleep schedule, create a relaxing bedtime routine, ensure your bedroom is dark and quiet, and avoid caffeine/screens before bed.");
      }
    } else {
      assessment.push("Your assessment indicates a high-risk profile, requiring urgent and serious attention to both blood pressure variability and lifestyle factors. It is critical to consult with a healthcare professional (cardiologist or GP) as soon as possible to discuss these findings and develop a comprehensive management plan.");
      if (bpvScore === 2) assessment.push("Significant and consistent blood pressure variability is present. This pattern can increase strain on your heart and blood vessels, necessitating thorough medical evaluation to identify underlying causes and appropriate interventions.");
      if (lifestyleScore >= 4) {
        assessment.push("Multiple high-risk lifestyle factors are significantly contributing to your elevated risk. Immediate and sustained changes are imperative to protect your cardiovascular health.");
        if (l.tobacco === 'Yes') assessment.push("Cessation of tobacco use is the single most impactful action you can take. Seek support from healthcare providers, nicotine replacement therapy, or counseling programs.");
        if (l.alcohol === 'Yes') assessment.push("Reducing or eliminating alcohol intake is strongly advised, as it can significantly impact blood pressure and overall heart health. Discuss safe limits or cessation strategies with your doctor.");
        if (l.stress === 'High') assessment.push("Chronic high stress is a major risk factor. Implement intensive stress management techniques and consider professional support (e.g., therapy, stress management courses) to develop coping mechanisms.");
        if (l.activity === 'Low') assessment.push("Gradually increase physical activity under medical guidance. Even light activities initially can make a difference, with a goal to build up to regular moderate exercise as advised by your doctor.");
        if (l.salt === 'High') assessment.push("Strictly adhere to a low-sodium diet. Work with a dietitian if possible to create a heart-healthy meal plan focused on whole, unprocessed foods.");
      }
    }

    assessment.push("Remember, this personalized assessment is based on the data provided and existing medical guidelines. It serves as an informational guide and *does not replace professional medical advice, diagnosis, or treatment*. Always consult with a qualified healthcare provider for any health concerns or before making changes to your medical regimen.");
    return assessment.join('\n\n');
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const dateStr = new Date().toLocaleDateString();
    
    // Header
    doc.setFillColor(30, 136, 229);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('VariaPulse Clinical Report', 15, 25);
    doc.setFontSize(10);
    doc.text(`Generated on: ${dateStr}`, 155, 25);

    // Patient Info
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text('Patient Information', 15, 55);
    doc.line(15, 58, 195, 58);
    doc.setFontSize(11);
    doc.text(`Patient ID: ${patientData.id || 'N/A'}`, 15, 68);
    doc.text(`Age: ${patientData.age || 'N/A'}`, 15, 75);
    doc.text(`Sex: ${patientData.sex || 'N/A'}`, 15, 82);

    // Clinical Findings
    doc.setFontSize(14);
    doc.text('Clinical Findings', 15, 100);
    doc.line(15, 103, 195, 103);
    doc.setFontSize(11);
    doc.text(`Mean Systolic BP: ${results.mean.toFixed(1)} mmHg`, 15, 113);
    doc.text(`BP Standard Deviation (SD): ${results.sd.toFixed(1)} mmHg`, 15, 120);
    doc.text(`Risk Classification: ${results.classification}`, 15, 127);

    // Lifestyle
    doc.setFontSize(14);
    doc.text('Lifestyle Assessment', 15, 145);
    doc.line(15, 148, 195, 148);
    doc.setFontSize(11);
    doc.text(`Lifestyle Risk Score: ${results.lifestyleScore}/6`, 15, 158);

    // Personalized Life Assessment
    doc.setFontSize(14);
    doc.text('Personalized Life Assessment', 15, 175);
    doc.line(15, 178, 195, 178);
    doc.setFontSize(10);
    const lifeAssessmentText = getLifeAssessment(results.totalRisk, results.bpvScore, results.lifestyleScore);
    const splitText = doc.splitTextToSize(lifeAssessmentText, 180);
    doc.text(splitText, 15, 188);

    // Clinical Recommendations (adjusting Y position due to new section)
    const recommendationsY = 188 + (splitText.length * doc.getTextDimensions('M').h) + 10;
    doc.setFontSize(14);
    doc.text('Clinical Recommendations', 15, recommendationsY);
    doc.line(15, recommendationsY + 3, 195, recommendationsY + 3);
    doc.setFontSize(10);
    const recs = getRecommendations(results.classification);
    let y = recommendationsY + 13;
    recs.forEach(rec => {
      doc.text(`• ${rec}`, 15, y);
      y += 8;
    });

    doc.save(`BP_Analysis_${patientData.id || 'Patient'}.pdf`);
  };

  const getRecommendations = (risk: string) => {
    if (risk === 'High') {
      return [
        'Immediate consultation with a cardiologist is recommended.',
        'Review current antihypertensive medication efficacy.',
        'Adopt a strict DASH diet with <1500mg sodium daily.',
        'Implement structured stress reduction (meditation/CBT).',
        '24-hour ambulatory blood pressure monitoring (ABPM) recommended.'
      ];
    }
    if (risk === 'Moderate') {
      return [
        'Schedule a follow-up visit within 4 weeks.',
        'Increase weekly aerobic activity to 150+ minutes.',
        'Reduce dietary sodium and processed food intake.',
        'Monitor sleep patterns and aim for 7-9 hours of quality rest.',
        'Keep a daily log of BP readings for the next 14 days.'
      ];
    }
    return [
      'Maintain current healthy lifestyle practices.',
      'Continue regular physical activity.',
      'Periodic BP screening every 6 months.',
      'Continue balanced nutrition with moderate salt intake.'
    ];
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <section className="text-center">
        <h2 className="text-4xl font-bold text-medical-dark">Clinical Analysis Results</h2>
        <p className="text-slate-500 mt-2">Integrated risk assessment based on variability indices and lifestyle factors.</p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Score Gauges */}
        <Card className="flex flex-col items-center text-center p-8 group">
          <div className="w-40 h-40 relative flex items-center justify-center mb-6">
            <svg className="w-full h-full -rotate-90">
              <circle cx="80" cy="80" r="70" className="fill-none stroke-slate-100" strokeWidth="12" />
              <motion.circle 
                cx="80" cy="80" r="70" 
                className="fill-none stroke-medical-primary" 
                strokeWidth="12" 
                strokeDasharray="440"
                initial={{ strokeDashoffset: 440 }}
                animate={{ strokeDashoffset: 440 - (440 * (results.bpvScore / 2)) }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-medical-dark">{results.bpvScore}</span>
              <span className="text-xs text-slate-400 font-bold uppercase">BPV Index</span>
            </div>
          </div>
          <h3 className="font-bold text-lg mb-2">Variability Score</h3>
          <p className="text-sm text-slate-500">Based on SD of {results.sd.toFixed(1)} mmHg</p>
        </Card>

        <Card className="flex flex-col items-center text-center p-8 group" delay={0.1}>
          <div className="w-40 h-40 relative flex items-center justify-center mb-6">
            <svg className="w-full h-full -rotate-90">
              <circle cx="80" cy="80" r="70" className="fill-none stroke-slate-100" strokeWidth="12" />
              <motion.circle 
                cx="80" cy="80" r="70" 
                className="fill-none stroke-medical-accent" 
                strokeWidth="12" 
                strokeDasharray="440"
                initial={{ strokeDashoffset: 440 }}
                animate={{ strokeDashoffset: 440 - (440 * (results.lifestyleScore / 6)) }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-medical-dark">{results.lifestyleScore}</span>
              <span className="text-xs text-slate-400 font-bold uppercase">Lifestyle Risk</span>
            </div>
          </div>
          <h3 className="font-bold text-lg mb-2">Behavioral Score</h3>
          <p className="text-sm text-slate-500">{results.lifestyleScore} risk factors identified</p>
        </Card>

        <Card className={cn(
          "flex flex-col items-center text-center p-8 border-2 shadow-2xl",
          results.color === 'emerald' && "border-emerald-100 bg-emerald-50/20",
          results.color === 'amber' && "border-amber-100 bg-amber-50/20",
          results.color === 'rose' && "border-rose-100 bg-rose-50/20",
        )} delay={0.2}>
          <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-lg bg-white">
            {results.classification === 'Low' && <CheckCircle2 className="text-emerald-500" size={40} />}
            {results.classification === 'Moderate' && <Info className="text-amber-500" size={40} />}
            {results.classification === 'High' && <AlertTriangle className="text-rose-500" size={40} />}
          </div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Overall Assessment</div>
          <h3 className={cn(
            "text-3xl font-black mb-4",
            results.color === 'emerald' && "text-emerald-600",
            results.color === 'amber' && "text-amber-600",
            results.color === 'rose' && "text-rose-600",
          )}>
            {results.classification} Risk
          </h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            The combined analysis indicates a {results.classification.toLowerCase()} probability of variability-related cardiovascular complications.
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Personalized Life Assessment */}
        <Card className="h-full bg-blue-50/50 border-blue-100">
          <h3 className="text-xl font-bold text-medical-dark mb-6 flex items-center gap-2">
            <MessageSquare size={20} className="text-blue-500" />
            Personalized Life Assessment
          </h3>
          <div className="space-y-4 text-slate-700 leading-relaxed">
            {getLifeAssessment(results.totalRisk, results.bpvScore, results.lifestyleScore)
              .split('\n\n')
              .map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
          </div>
        </Card>

        <Card className="h-full">
          <h3 className="text-xl font-bold text-medical-dark mb-6 flex items-center gap-2">
            <Heart size={20} className="text-rose-500" />
            Clinical Recommendations
          </h3>
          <div className="space-y-4">
            {getRecommendations(results.classification).map((rec, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + (i * 0.1) }}
                className="flex gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:bg-white hover:shadow-md transition-all duration-300"
              >
                <div className="w-2 h-2 rounded-full bg-medical-primary mt-2 group-hover:scale-150 transition-transform" />
                <p className="text-slate-700 font-medium">{rec}</p>
              </motion.div>
            ))}
          </div>
        </Card>

        <div className="space-y-8">
          <Card className="bg-medical-primary text-white overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FileText size={20} />
                Medical Report
              </h3>
              <p className="text-white/80 mb-6 text-sm">
                Generate a comprehensive PDF report containing all patient data, variability indices, and clinical recommendations.
              </p>
              <Button 
                variant="secondary" 
                className="w-full bg-white text-medical-primary hover:bg-slate-50"
                onClick={generatePDF}
              >
                <Download size={20} className="mr-2" />
                Download PDF Report
              </Button>
            </div>
            {/* Abstract design elements */}
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-medical-accent/20 rounded-full blur-2xl" />
          </Card>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              variant="outline"
              className="flex-1 border-slate-200 text-slate-500 hover:bg-slate-50"
              onClick={() => setStep(2)} // Navigate back to Lifestyle Assessment
            >
              <ChevronLeft size={20} className="mr-2" />
              Back to Lifestyle
            </Button>
            <Button
              variant="outline" 
              className="flex-1 border-slate-200 text-slate-500 hover:bg-slate-50"
              onClick={() => resetData()}
            >
              <RotateCcw size={20} className="mr-2" />
              Start New Analysis
            </Button>
            <Button className="flex-1">
              <ShieldCheck size={20} className="mr-2" />
              Save to Patient Records
            </Button>
          </div>

          <Card className="bg-slate-100/50 border-none shadow-none">
            <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2">
              <Activity size={16} className="text-medical-primary" />
              Analysis Summary
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-slate-500">Readings Analyzed:</div>
              <div className="font-bold text-right text-slate-700">{patientData.readings.length}</div>
              <div className="text-slate-500">Mean Systolic:</div>
              <div className="font-bold text-right text-slate-700">{results.mean.toFixed(1)} mmHg</div>
              <div className="text-slate-500">BPV Index (SD):</div>
              <div className="font-bold text-right text-slate-700">{results.sd.toFixed(1)} mmHg</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Results;
