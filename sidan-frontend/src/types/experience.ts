/** Modelo adaptado a las herramientas financieras reales de SIDAA. */
export type ExperienceCategory = 'registro' | 'análisis' | 'consulta' | 'referencia';
export interface Experience {
  id: string;
  title: string;
  description: string;
  category: ExperienceCategory;
  rating?: number;
  imageUrl?: string;
  href?: string;
}
