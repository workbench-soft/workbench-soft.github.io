import { useEffect, useRef, useState } from 'react';
import { paintLanguage } from './paint-language';

/** Tells a screen reader a result that is visible elsewhere, once it stops changing. */
export function SpokenResult({ result }: { result: string }) {
  const first = useRef(result);
  const [spoken, setSpoken] = useState('');
  useEffect(() => {
    if (result === first.current) return;
    first.current = '';
    const timer = setTimeout(() => setSpoken(result), 400);
    return () => clearTimeout(timer);
  }, [result]);
  return (
    <span role="status" className="spoken" lang={paintLanguage()}>
      {spoken}
    </span>
  );
}
