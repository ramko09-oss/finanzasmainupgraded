import { useEffect, useState } from 'react';
/** Mantiene la entrada inmediata y agrupa el trabajo de filtrado durante la escritura. */
export default function useDebouncedValue<T>(value:T, delay=180):T {
  const [settled,setSettled]=useState(value);
  useEffect(()=>{const timer=setTimeout(()=>setSettled(value),delay);return ()=>clearTimeout(timer);},[value,delay]);
  return settled;
}
