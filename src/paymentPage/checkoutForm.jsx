import React, { useState } from "react";

export default function CheckoutForm({ contract, onSuccess }) {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardholderName, setCardholderName] = useState("");
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!cardholderName.trim())
      newErrors.cardholderName = "اسم حامل البطاقة مطلوب";

    const cleanCard = cardNumber.replace(/\D/g, "");
    if (cleanCard.length !== 16)
      newErrors.cardNumber = "رقم البطاقة يجب أن يكون 16 رقماً";

    const cleanExpiry = expiry.replace(/\D/g, "");
    if (cleanExpiry.length !== 4) {
      newErrors.expiry = "التاريخ يجب أن يكون 4 أرقام (مثل: 1225)";
    } else {
      const month = parseInt(cleanExpiry.slice(0, 2));
      if (month < 1 || month > 12)
        newErrors.expiry = "الشهر يجب أن يكون بين 01 و 12";
    }

    if (!/^\d{3,4}$/.test(cvc))
      newErrors.cvc = "رمز الأمان يجب أن يكون 3 أو 4 أرقام";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // تنسيق رقم البطاقة
  const formatCardNumber = (value) => value.replace(/\D/g, "").slice(0, 16);

  const handleCardNumberChange = (e) => {
    const clean = formatCardNumber(e.target.value);
    setCardNumber(clean);
    if (errors.cardNumber) setErrors((prev) => ({ ...prev, cardNumber: null }));
  };

  // تنسيق التاريخ
  const formatExpiry = (value) => {
    const clean = value.replace(/\D/g, "").slice(0, 4);
    if (clean.length >= 2) return clean.slice(0, 2) + "/" + clean.slice(2);
    return clean;
  };

  const handleExpiryChange = (e) => {
    const formatted = formatExpiry(e.target.value);
    setExpiry(formatted);
    if (errors.expiry) setErrors((prev) => ({ ...prev, expiry: null }));
  };

  // معالجة الدفع
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    const paymentResult = {
      id: "pay_" + Date.now(),
      amount: contract.value,
      currency: contract.currency,
      status: "succeeded",
      contractId: contract.id || "temp_" + Date.now(),
      cardLast4: cardNumber.slice(-4),
    };

    console.log("✅ الدفع ناجح:", paymentResult);
    onSuccess?.(paymentResult);
  };

  return (
    <div className="checkout-container">
      <form onSubmit={handleSubmit}>
        <div className="amount-summary">
          <h3 className="amount-title">المبلغ الإجمالي</h3>
          <div className="amount-value">
            {contract.value} {contract.currency}
          </div>
        </div>

        <div className="card-info-box">
          <h4 className="card-info-title">معلومات البطاقة</h4>

          <div className="input-group">
            <label
              className={`input-label ${errors.cardholderName ? "error" : ""}`}
            >
              اسم حامل البطاقة
            </label>
            <input
              type="text"
              placeholder="الاسم كما هو على البطاقة"
              value={cardholderName}
              onChange={(e) => {
                setCardholderName(e.target.value);
                if (errors.cardholderName)
                  setErrors((prev) => ({ ...prev, cardholderName: null }));
              }}
              className={`payment-input ${
                errors.cardholderName ? "error" : ""
              }`}
            />
            {errors.cardholderName && (
              <div className="field-error">{errors.cardholderName}</div>
            )}
          </div>

          <div className="input-group">
            <label
              className={`input-label ${errors.cardNumber ? "error" : ""}`}
            >
              رقم البطاقة
            </label>
            <input
              type="text"
              placeholder="1234567890123456"
              value={cardNumber}
              onChange={handleCardNumberChange}
              maxLength={16}
              className={`payment-input card-number-input ${
                errors.cardNumber ? "error" : ""
              }`}
            />
            {errors.cardNumber && (
              <div className="field-error">{errors.cardNumber}</div>
            )}
          </div>

          <div className="input-row">
            <div>
              <label className={`input-label ${errors.expiry ? "error" : ""}`}>
                تاريخ الانتهاء
              </label>
              <input
                type="text"
                placeholder="MMYY"
                value={expiry}
                onChange={handleExpiryChange}
                maxLength={5}
                className={`payment-input expiry-input ${
                  errors.expiry ? "error" : ""
                }`}
              />
              {errors.expiry && (
                <div className="field-error">{errors.expiry}</div>
              )}
            </div>

            <div>
              <label className={`input-label ${errors.cvc ? "error" : ""}`}>
                رمز الأمان (CVC)
              </label>
              <input
                type="text"
                placeholder="123"
                value={cvc}
                onChange={(e) => {
                  setCvc(e.target.value.replace(/\D/g, "").slice(0, 4));
                  if (errors.cvc) setErrors((prev) => ({ ...prev, cvc: null }));
                }}
                maxLength={4}
                className={`payment-input cvc-input ${
                  errors.cvc ? "error" : ""
                }`}
              />
              {errors.cvc && <div className="field-error">{errors.cvc}</div>}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn--secondary btn--lg"
          style={{ width: "100%", marginTop: "20px" }}
        >
          <>
            <span className="payment-button-icon"></span>
            ادفع {contract.value} {contract.currency}
          </>
        </button>
      </form>
    </div>
  );
}
