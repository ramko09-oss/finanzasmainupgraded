import { useState } from 'react';
import { useExperiences } from './useExperiences';
import { useFavorites } from '../../hooks/useFavorites';
import ExperienceCard from '../../components/ExperienceCard';
export default function RemoteCatalog(){
  const [page,setPage]=useState(1);const query=useExperiences(page);const {isFavorite,toggleFavorite}=useFavorites();
  return <section className="remote-catalog" aria-labelledby="external-catalog-title">
    <h2 id="external-catalog-title">Publicaciones externas</h2>
    <p>Contenido de referencia de <a href="https://jsonplaceholder.typicode.com/" target="_blank" rel="noreferrer">JSONPlaceholder</a>. Esta fuente no representa movimientos ni recomendaciones financieras.</p>
    <div className="catalog-results" aria-busy={query.isFetching}>
      {query.isPending?<p role="status">Cargando publicaciones…</p>:query.isError?<div role="alert"><p>{query.error.message}</p><button className="btn" onClick={()=>query.refetch()}>Reintentar publicaciones</button></div>:
      <><p role="status">Página {page} · {query.data.items.length} publicaciones{query.isFetching?' · Actualizando…':''}</p>
        <div className="experience-grid">{query.data.items.map(post=><ExperienceCard key={post.id} item={{id:`post-${post.id}`,title:post.title,description:post.body,category:'referencia'}} favorite={isFavorite(`post-${post.id}`)} onToggleFavorite={toggleFavorite} />)}</div>
      </>}
    </div>
    <nav className="catalog-pagination" aria-label="Páginas de publicaciones">
      <button className="btn" disabled={page===1||query.isFetching} onClick={()=>setPage(p=>p-1)}>Anterior</button>
      <span>Página {page}</span><button className="btn" disabled={!query.data||query.isFetching||page*6>=query.data.total} onClick={()=>setPage(p=>p+1)}>Siguiente</button>
    </nav>
  </section>;
}
