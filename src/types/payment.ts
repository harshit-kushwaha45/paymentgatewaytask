export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';

export type Currency = 'INR' | 'USD';

export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

export type FailureKind = 'declined' | 'network' | 'timeout';

export interface CardDetails {
  number: string;
  holderName: string;
  expiry: string;
  cvv: string;
}

export interface PaymentPayload {
  transactionId: string;
  attempt: number;
  amount: number;
  currency: Currency;
  card: CardDetails;
}

export type GatewayResponse =
  | { status: 'success'; transactionId: string; authCode: string; processedAt: string }
  | { status: 'failed'; transactionId: string; reason: string; processedAt: string };

export interface AttemptRecord {
  attempt: number;
  status: Exclude<PaymentStatus, 'idle' | 'processing'>;
  message: string;
  at: string;
}

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  cardType: CardType;
  last4: string;
  holderName: string;
  createdAt: string;
  updatedAt: string;
  attempts: AttemptRecord[];
  authCode?: string;
  failureReason?: string;
}

export interface PaymentFormValues {
  holderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export type FormField = Exclude<keyof PaymentFormValues, 'currency'>;

export type FormErrors = Partial<Record<FormField, string>>;

export type HistoryFilter = 'all' | Extract<PaymentStatus, 'success' | 'failed' | 'timeout'>;