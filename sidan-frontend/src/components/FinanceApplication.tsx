'use client';
import dynamic from 'next/dynamic';
const FinanceApp=dynamic(()=>import('../App.jsx'),{ssr:false,loading:()=> <main className="site-main" role="status">Cargando tus finanzas…</main>});
export default function FinanceApplication(){return <div className="finance-page"><FinanceApp /></div>;}
