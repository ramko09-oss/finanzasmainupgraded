import type { Metadata } from 'next';
import FinanceApplication from '../../components/FinanceApplication';
export const metadata:Metadata={title:'Mis finanzas',description:'Accede a tus ingresos, gastos, historial y resumen mensual.'};
export default function FinancePage(){return <FinanceApplication />;}
