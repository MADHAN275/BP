import React, { useState, useEffect } from 'react';
import { AppContext, initialData } from './state';
import type { PatientData } from './types';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patientData, setPatientData] = useState<PatientData>(() => {
    const saved = localStorage.getItem('bp_v_data');
    return saved ? JSON.parse(saved) : initialData;
  });
  const [step, setStep] = useState(1);

  useEffect(() => {
    localStorage.setItem('bp_v_data', JSON.stringify(patientData));
  }, [patientData]);

  const resetData = () => {
    setPatientData(initialData);
    setStep(1);
    localStorage.removeItem('bp_v_data');
  };

  return (
    <AppContext.Provider value={{ patientData, setPatientData, step, setStep, resetData }}>
      {children}
    </AppContext.Provider>
  );
};
