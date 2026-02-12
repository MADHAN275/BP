import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Reading {
  id: string;
  date: string;
  sbp: number;
  dbp: number;
}

export interface PatientData {
  id: string;
  age: string;
  sex: string;
  readings: Reading[];
  lifestyle: {
    stress: 'Low' | 'High';
    activity: 'Low' | 'High';
    salt: 'Low' | 'High';
    tobacco: 'Yes' | 'No';
    alcohol: 'Yes' | 'No';
    sleep: 'Good' | 'Bad';
  };
}

interface AppContextType {
  patientData: PatientData;
  setPatientData: React.Dispatch<React.SetStateAction<PatientData>>;
  step: number;
  setStep: (step: number) => void;
  resetData: () => void;
}

const initialData: PatientData = {
  id: '',
  age: '',
  sex: '',
  readings: [],
  lifestyle: {
    stress: 'Low',
    activity: 'High',
    salt: 'Low',
    tobacco: 'No',
    alcohol: 'No',
    sleep: 'Good',
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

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

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
