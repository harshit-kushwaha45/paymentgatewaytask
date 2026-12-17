import { useMemo, useState } from 'react';
import type { Currency, FormErrors, FormField, PaymentFormValues } from '../types/payment';
import { cvvLengthFor, detectCardType, digitsOnly, formatCardNumber, maxCardLength } from '../utils/card';
import { sanitizeAmount } from '../utils/currency';
import { formatExpiry } from '../utils/expiry';
import { validateForm } from '../utils/validation';

export const EMPTY_FORM: PaymentFormValues = {
  holderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

type Touched = Partial<Record<FormField, boolean>>;

/** Decides when an error is worth showing before the user leaves the field. */
function readyToJudge(field: FormField, values: PaymentFormValues): boolean {
  const type = detectCardType(values.cardNumber);
  switch (field) {
    case 'cardNumber': {
      const length = digitsOnly(values.cardNumber).length;
      return length >= maxCardLength(type) || (type === 'unknown' && length >= 2);
    }
    case 'expiry':
      return values.expiry.length === 5 || /^(1[3-9]|00)/.test(values.expiry);
    case 'cvv':
      return values.cvv.length > cvvLengthFor(type);
    case 'amount':
      return values.amount !== '';
    case 'holderName':
      return /[^A-Za-z .'-]/.test(values.holderName);
  }
}

function normalise(field: FormField, raw: string, previous: PaymentFormValues): string {
  switch (field) {
    case 'cardNumber':
      return formatCardNumber(raw);
    case 'expiry':
      return formatExpiry(raw, previous.expiry);
    case 'cvv':
      return digitsOnly(raw).slice(0, 4);
    case 'amount':
      return sanitizeAmount(raw);
    case 'holderName':
      return raw.replace(/\s{2,}/g, ' ').slice(0, 26);
  }
}

export function usePaymentForm(initial: PaymentFormValues = EMPTY_FORM) {
  const [values, setValues] = useState<PaymentFormValues>(initial);
  const [touched, setTouched] = useState<Touched>({});

  const errors = useMemo(() => validateForm(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  const visibleErrors = useMemo(() => {
    const shown: FormErrors = {};
    for (const [field, message] of Object.entries(errors) as [FormField, string][]) {
      if (touched[field] || readyToJudge(field, values)) shown[field] = message;
    }
    return shown;
  }, [errors, touched, values]);

  const setField = (field: FormField, raw: string) => {
    setValues((prev) => ({ ...prev, [field]: normalise(field, raw, prev) }));
  };

  const setCurrency = (currency: Currency) => setValues((prev) => ({ ...prev, currency }));

  const markTouched = (field: FormField) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const touchAll = () => {
    setTouched({ holderName: true, cardNumber: true, expiry: true, cvv: true, amount: true });
  };

  const fill = (next: Partial<PaymentFormValues>) => {
    setValues((prev) => ({ ...prev, ...next, cardNumber: formatCardNumber(next.cardNumber ?? prev.cardNumber) }));
    setTouched({});
  };

  const reset = (next: PaymentFormValues = EMPTY_FORM) => {
    setValues(next);
    setTouched({});
  };

  return { values, errors, visibleErrors, isValid, setField, setCurrency, markTouched, touchAll, fill, reset };
}

export type PaymentFormController = ReturnType<typeof usePaymentForm>;