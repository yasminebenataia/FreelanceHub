import React, { useState } from 'react';
import Step1Account from './Step1Account';
import Step2CV from './Step2CV';
import Step3Skills from './Step3Skills';
import Step4Profile from './Step4Profile';
import Step5Success from './Step5Success';
import './FreelanceRegister.css';

export default function FreelanceRegister() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    skills: [],
    experienceLevel: '',
    mainDomain: '',
    availability: '',
    workMode: '',
    tjm: 300,
    projectType: [],
    missionDuration: '',
    bio: '',
    userId: null,
  });

  const updateData = (newData) => setFormData((prev) => ({ ...prev, ...newData }));

  const steps = [Step1Account, Step2CV, Step3Skills, Step4Profile, Step5Success];
  const CurrentStep = steps[step - 1];

  return (
    <div className="register-wrapper">
      {/* Progress bar */}
      {step < 5 && (
        <div className="progress-bar">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className={`progress-step ${step >= s ? 'active' : ''}`}>
              <div className="progress-dot">{step > s ? '✓' : s}</div>
              <span>{['Compte', 'CV', 'Compétences', 'Profil'][s - 1]}</span>
            </div>
          ))}
          <div className="progress-line">
            <div className="progress-fill" style={{ width: `${((step - 1) / 3) * 100}%` }} />
          </div>
        </div>
      )}

      <CurrentStep
        formData={formData}
        updateData={updateData}
        onNext={() => setStep((s) => s + 1)}
        onBack={() => setStep((s) => s - 1)}
      />
    </div>
  );
}