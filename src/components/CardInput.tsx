import { useLayoutEffect, useRef, type ChangeEvent } from 'react';
import { caretAfterFormat, detectCardType, formatCardNumber } from '../utils/card';
import { CardBrand } from './CardBrand';
import { TextField } from './TextField';

interface CardInputProps {
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function CardInput({ value, error, onChange, onBlur }: CardInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input && pendingCaret.current !== null && document.activeElement === input) {
      input.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
    pendingCaret.current = null;
  }, [value]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const caret = event.target.selectionStart ?? raw.length;
    const formatted = formatCardNumber(raw);
    pendingCaret.current = caret >= raw.length ? formatted.length : caretAfterFormat(raw, caret, formatted);
    onChange(raw);
  };

  return (
    <TextField
      ref={inputRef}
      id="card-number"
      name="cardnumber"
      label="Card number"
      inputMode="numeric"
      autoComplete="cc-number"
      placeholder="1234 1234 1234 1234"
      spellCheck={false}
      value={value}
      error={error}
      onChange={handleChange}
      onBlur={onBlur}
      adornment={<CardBrand type={detectCardType(value)} />}
      className="font-mono tracking-wide"
    />
  );
}