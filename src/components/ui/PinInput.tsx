import React, { useState, useRef } from 'react';
import { IconEye, IconEyeOff } from '@/components/ui/Icons';
import styles from './PinInput.module.css';

interface PinInputProps {
  value: string;
  onChange: (val: string) => void;
  length?: number;
}

export default function PinInput({ value, onChange, length = 5 }: PinInputProps) {
  const [show, setShow] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > length) {
      val = val.slice(0, length);
      alert(`Only ${length} digits allowed`);
    }
    onChange(val);
  };

  return (
    <div className={styles.container}>
      <div className={styles.boxes} onClick={() => inputRef.current?.focus()}>
        {Array.from({ length }).map((_, i) => {
          const char = value[i];
          return (
            <div key={i} className={`${styles.box} ${char ? styles.filled : ''}`}>
              {char ? (show ? char : '•') : ''}
            </div>
          );
        })}
      </div>
      <input
        ref={inputRef}
        type="text"
        className={styles.hiddenInput}
        value={value}
        onChange={handleChange}
        maxLength={length + 1}
      />
      <button 
        type="button" 
        className={styles.eyeBtn}
        onClick={() => setShow(!show)}
      >
        {show ? <IconEyeOff size={20} /> : <IconEye size={20} />}
      </button>
    </div>
  );
}
