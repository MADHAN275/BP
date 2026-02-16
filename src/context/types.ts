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
