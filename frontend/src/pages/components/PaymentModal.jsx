// src/pages/components/PaymentModal.jsx
import React, { useState } from 'react';
import './PaymentModal.css';

// ==================== SVG ICONS UNIQUEMENT ====================
const Icons = {
  Payment: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
      <circle cx="17" cy="15" r="1" fill="currentColor" stroke="none" />
      <line x1="2" y1="8" x2="22" y2="8" />
    </svg>
  ),
  CreditCard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
      <circle cx="16" cy="14" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  Bank: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="9" width="18" height="12" rx="2" />
      <polyline points="3 12 12 5 21 12" />
      <line x1="7" y1="15" x2="17" y2="15" />
      <circle cx="12" cy="15" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  Close: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Secure: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L3 7v6c0 5.55 9 9 9 9s9-3.45 9-9V7l-9-5z" />
      <path d="M12 8v4" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  ),
  TunisianFlag: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <path d="M8 5L12 8L16 5" />
    </svg>
  ),
  Email: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22 6 12 13 2 6" />
    </svg>
  ),
  Alert: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </circle>
    </svg>
  ),
  Success: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Lock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Building: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
      <path d="M9 22v-4h6v4" />
      <line x1="9" y1="12" x2="9.01" y2="12" />
      <line x1="15" y1="12" x2="15.01" y2="12" />
      <line x1="9" y1="16" x2="9.01" y2="16" />
      <line x1="15" y1="16" x2="15.01" y2="16" />
      <line x1="9" y1="8" x2="9.01" y2="8" />
      <line x1="15" y1="8" x2="15.01" y2="8" />
    </svg>
  ),
  Hash: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
      <line x1="10" y1="3" x2="8" y2="21" />
      <line x1="16" y1="3" x2="14" y2="21" />
    </svg>
  ),
  FileText: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  ),
  ShieldCheck: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
  ArrowRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  Wallet: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" />
      <path d="M20 12v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16v4z" />
      <circle cx="16" cy="14" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
};

// Cartes de démonstration
const DEMO_CARDS = [
  { number: '4242 4242 4242 4242', brand: 'Visa', expiry: '12/28', cvc: '123' },
  { number: '5555 5555 5555 4444', brand: 'Mastercard', expiry: '12/28', cvc: '123' },
  { number: '3782 8224 6310 005', brand: 'American Express', expiry: '12/28', cvc: '1234' },
];

// Banques tunisiennes avec logos SVG
const TUNISIAN_BANKS = [
  { code: '01', name: 'BIAT', logo: 'BIAT' },
  { code: '02', name: 'STB', logo: 'STB' },
  { code: '03', name: 'ATB', logo: 'ATB' },
  { code: '04', name: 'BH', logo: 'BH' },
  { code: '05', name: 'UIB', logo: 'UIB' },
  { code: '06', name: 'ZITOUNA', logo: 'ZIT' },
];

export default function PaymentModal({ contractId, amount, clientId, isOpen, onClose, onSuccess }) {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [selectedBank, setSelectedBank] = useState('01');

  // Formulaire carte bancaire
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');

  // Formulaire virement bancaire
  const [reference, setReference] = useState('');

  const formatCardNumber = (value) => {
    const v = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
    return v.substring(0, 19);
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\//g, '').replace(/(\d{2})(\d{0,2})/, '$1/$2');
    return v.substring(0, 5);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setError('');

    try {
      // 1. Créer l'intention de paiement
      const response = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ contractId, clientId })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création du paiement');
      }

      // 2. Simuler une vérification de carte
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 3. Préparer les détails du paiement
      let paymentDetails = {};

      if (paymentMethod === 'card') {
        const last4 = cardNumber.replace(/\s/g, '').slice(-4);
        const brand = DEMO_CARDS.find(c => c.number.replace(/\s/g, '') === cardNumber.replace(/\s/g, ''))?.brand || 'Carte bancaire';
        paymentDetails = { cardLast4: last4, cardBrand: brand };
      } else {
        const bank = TUNISIAN_BANKS.find(b => b.code === selectedBank);
        paymentDetails = { bankCode: selectedBank, bankName: bank?.name, reference };
      }

      // 4. Confirmer le paiement
      const confirmRes = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          paymentIntentId: data.paymentIntentId,
          paymentDetails
        })
      });

      const confirmData = await confirmRes.json();

      if (!confirmRes.ok) {
        throw new Error(confirmData.error || 'Erreur lors de la confirmation');
      }

      // 5. Succès
      onSuccess({
        paymentIntentId: data.paymentIntentId,
        amount: data.amount,
        status: confirmData.status
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="payment-modal-overlay" onClick={onClose}>
      <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="payment-modal-header">
          <div className="payment-modal-header__left">
            <div className="payment-modal-header__icon">
              <Icons.Payment />
            </div>
            <div>
              <h2>Paiement sécurisé</h2>
              <span className="payment-modal-header__subtitle">Tunisie</span>
            </div>
          </div>
          <button className="payment-modal-close" onClick={onClose} aria-label="Fermer">
            <Icons.Close />
          </button>
        </div>

        {/* Body */}
        <div className="payment-modal-body">
          {/* Montant */}
          <div className="payment-amount">
            <div className="payment-amount__label">
              <Icons.Wallet />
              <span>Montant à payer</span>
            </div>
            <div className="payment-amount__value">
              {amount.toLocaleString('fr-FR')}
              <span className="payment-amount__currency">TND</span>
            </div>
          </div>

          {/* Méthodes de paiement */}
          <div className="payment-methods">
            <button
              className={`method-btn ${paymentMethod === 'card' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('card')}
              type="button"
            >
              <div className="method-btn__icon">
                <Icons.CreditCard />
              </div>
              <span className="method-btn__label">Carte bancaire</span>
              {paymentMethod === 'card' && (
                <div className="method-btn__check">
                  <Icons.Check />
                </div>
              )}
            </button>
            <button
              className={`method-btn ${paymentMethod === 'bank' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('bank')}
              type="button"
            >
              <div className="method-btn__icon">
                <Icons.Bank />
              </div>
              <span className="method-btn__label">Virement bancaire</span>
              {paymentMethod === 'bank' && (
                <div className="method-btn__check">
                  <Icons.Check />
                </div>
              )}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="payment-form">
            {paymentMethod === 'card' ? (
              <div className="payment-form__card">
                <div className="form-group">
                  <label className="form-label">
                    <Icons.User />
                    <span>Nom sur la carte</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="John Doe"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Icons.CreditCard />
                    <span>Numéro de carte</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="4242 4242 4242 4242"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    maxLength="19"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      <Icons.Calendar />
                      <span>Expiration</span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      maxLength="5"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      <Icons.Lock />
                      <span>CVC</span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="123"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                      maxLength="4"
                      required
                    />
                  </div>
                </div>

                {/* Cartes de démonstration */}
                <div className="demo-cards">
                  <div className="demo-cards__header">
                    <Icons.ShieldCheck />
                    <span>Cartes de démonstration</span>
                  </div>
                  <div className="demo-cards__list">
                    {DEMO_CARDS.map(card => (
                      <button
                        key={card.number}
                        type="button"
                        className="demo-card"
                        onClick={() => {
                          setCardNumber(card.number);
                          setCardExpiry(card.expiry);
                          setCardCvc(card.cvc);
                        }}
                      >
                        <span className="demo-card__brand">{card.brand}</span>
                        <span className="demo-card__number">•••• {card.number.slice(-4)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="payment-form__bank">
                <div className="form-group">
                  <label className="form-label">
                    <Icons.Building />
                    <span>Sélectionnez votre banque</span>
                  </label>
                  <div className="banks-list">
                    {TUNISIAN_BANKS.map(bank => (
                      <button
                        key={bank.code}
                        type="button"
                        className={`bank-btn ${selectedBank === bank.code ? 'active' : ''}`}
                        onClick={() => setSelectedBank(bank.code)}
                      >
                        <span className="bank-btn__logo">{bank.logo}</span>
                        <span className="bank-btn__name">{bank.name}</span>
                        {selectedBank === bank.code && (
                          <div className="bank-btn__check">
                            <Icons.Check />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Icons.Hash />
                    <span>Référence de virement</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ex: VIREMENT-001"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                  />
                </div>

                <div className="bank-info">
                  <div className="bank-info__header">
                    <Icons.FileText />
                    <span>Informations bancaires</span>
                  </div>
                  <div className="bank-info__row">
                    <span className="bank-info__label">IBAN</span>
                    <span className="bank-info__value">TN59 1006 7060 1234 5678 9012</span>
                  </div>
                  <div className="bank-info__row">
                    <span className="bank-info__label">BIC</span>
                    <span className="bank-info__value">BITTNTT</span>
                  </div>
                  <div className="bank-info__row">
                    <span className="bank-info__label">Référence</span>
                    <span className="bank-info__value bank-info__value--highlight">FREELANCE_{contractId}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Erreur */}
            {error && (
              <div className="payment-error">
                <div className="payment-error__icon">
                  <Icons.Alert />
                </div>
                <span>{error}</span>
              </div>
            )}

            {/* Actions */}
            <div className="payment-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Annuler
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={processing}
              >
                {processing ? (
                  <>
                    <div className="btn-primary__spinner">
                      <Icons.Loading />
                    </div>
                    <span>Traitement...</span>
                  </>
                ) : (
                  <>
                    <Icons.ArrowRight />
                    <span>Payer {amount.toLocaleString('fr-FR')} TND</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="payment-modal-footer">
          <div className="payment-secure">
            <div className="payment-secure__item">
              <Icons.Secure />
              <span>Paiement 100% sécurisé</span>
            </div>
            <div className="payment-secure__divider" />
            <div className="payment-secure__item">
              <Icons.TunisianFlag />
              <span>Conforme normes tunisiennes</span>
            </div>
            <div className="payment-secure__divider" />
            <div className="payment-secure__item">
              <Icons.Email />
              <span>Reçu envoyé par email</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}