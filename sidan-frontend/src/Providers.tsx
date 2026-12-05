'use client';
import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import PreferenceSync from './components/PreferenceSync';
export default function Providers({children}:{children:ReactNode}){
  const [client]=useState(()=>new QueryClient());
  return <QueryClientProvider client={client}><PreferenceSync />{children}</QueryClientProvider>;
}
