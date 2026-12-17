import { useCallback, useEffect, useRef } from 'react';
import { chargeCard } from '../services/paymentService';
import { usePaymentStore } from '../store/paymentStore';
import type { PaymentFormValues } from '../types/payment';

export function usePaymentFlow() {
  const beginAttempt = usePaymentStore((s) => s.beginAttempt);
  const resolveAttempt = usePaymentStore((s) => s.resolveAttempt);
  const status = usePaymentStore((s) => s.status);
  const inFlight = useRef(false);
  const unmount = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    unmount.current = controller;
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (status !== 'processing') return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [status]);

  const pay = useCallback(
    async (values: PaymentFormValues) => {
      if (inFlight.current) return;
      const payload = beginAttempt(values);
      if (!payload) return;

      inFlight.current = true;
      try {
        const outcome = await chargeCard(payload, { signal: unmount.current?.signal });
        if (outcome.status !== 'cancelled') resolveAttempt(payload.transactionId, outcome);
      } finally {
        inFlight.current = false;
      }
    },
    [beginAttempt, resolveAttempt],
  );

  const retry = useCallback(() => {
    const active = usePaymentStore.getState().active;
    if (active) void pay(active.values);
  }, [pay]);

  return { pay, retry };
}