import { motion, useReducedMotion, type Variants } from 'motion/react';
import type { Experience } from '../types/experience';
interface ExperienceCardProps {
  item: Experience;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect?: (id: string) => void;
}
export default function ExperienceCard({ item, favorite, onToggleFavorite, onSelect }: ExperienceCardProps) {
  const reduced = useReducedMotion();
  const variants: Variants = {
    hidden: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 14 },
    visible: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : .25 } }
  };
  return <motion.article className="card experience-card" variants={variants} initial="hidden"
    whileInView="visible" viewport={{ once: true, amount: .15 }}
    whileHover={reduced ? {} : { y: -3 }}>
    {item.imageUrl ? <img src={item.imageUrl} alt="" width="320" height="180" loading="lazy" /> : <div className="experience-symbol" aria-hidden="true">{item.category === 'registro' ? '+' : item.category === 'análisis' ? '↗' : '≡'}</div>}
    <p className="experience-category">{item.category}</p>
    <h2>{item.title}</h2><p>{item.description}</p>
    <p className="experience-rating">{item.rating === undefined ? 'Sin valoraciones publicadas' : <span aria-label={`Valoración: ${item.rating} de 5`}>{item.rating}/5</span>}</p>
    <div className="experience-actions">
      <motion.button className="btn" type="button" aria-pressed={favorite}
        whileTap={reduced ? {} : { scale: .97 }} onClick={() => onToggleFavorite(item.id)}>
        {favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      </motion.button>
      {onSelect && <motion.button className="btn btn-primary" type="button" whileTap={reduced ? {} : { scale: .97 }} onClick={() => onSelect(item.id)}>Ver detalle</motion.button>}
    </div>
  </motion.article>;
}
