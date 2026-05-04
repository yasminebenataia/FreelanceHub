import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import './RegisterClient.css';
import Step1AccountClient from './Step1AccountClient';   // ← même dossier pages/
import Step2ProfileClient from './Step2ProfileClient';   // ← même dossier pages/
import StepSuccessClient  from './StepSuccessClient';    // ← même dossier pages/

const STEPS = ['Compte', 'Votre entreprise', 'Terminé'];

export default function RegisterClient() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  const [data, setData] = useState({
    // Step 1
    firstName: '', lastName: '', email: '', password: '',
    // Step 2
    companyName: '', companyType: '', teamSize: '',
    talentType: '', budget: '', urgency: '', description: '',
  });

  const update = (fields) => setData(d => ({ ...d, ...fields }));
  const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep(s => Math.max(s - 1, 0));

  const progressPct = (step / (STEPS.length - 1)) * 100;

  return (
    <div className="reg-page reg-page--client">

      {/* ── NAVBAR ── */}
      <nav className="reg-nav">
        <a href="/" className="reg-nav__logo">
          Freelance<span>Pro</span>
        </a>
        {step < STEPS.length - 1 && (
          <span className="reg-nav__step-info">
            Étape {step + 1} sur {STEPS.length - 1}
          </span>
        )}
      </nav>

      {/* ── PROGRESS BAR ── */}
      {step < STEPS.length - 1 && (
        <div className="reg-progress">
          <div className="reg-progress__bar">
            <div
              className="reg-progress__fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="reg-progress__labels">
            {STEPS.slice(0, -1).map((label, i) => (
              <span
                key={i}
                className={
                  'reg-progress__label' +
                  (i === step ? ' active' : '') +
                  (i < step   ? ' done'   : '')
                }
              >
                {i < step ? '✓ ' : ''}{label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── STEPS ── */}
      <main className="reg-main">
        <div className="reg-card" key={step}>
          {step === 0 && <Step1AccountClient data={data} update={update} onNext={next} />}
          {step === 1 && <Step2ProfileClient data={data} update={update} onNext={next} onBack={prev} />}
          {step === 2 && <StepSuccessClient  data={data} navigate={navigate} />}
        </div>
      </main>
    </div>
  );
}