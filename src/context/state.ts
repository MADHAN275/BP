import { createContext, useContext } from 'react';
import type { PatientData } from './types';

export interface AppContextType {
  patientData: PatientData;
  setPatientData: React.Dispatch<React.SetStateAction<PatientData>>;
  step: number;
  setStep: (step: number) => void;
  resetData: () => void;
}

export const initialData: PatientData = {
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

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
