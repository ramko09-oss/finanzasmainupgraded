import type { Metadata } from 'next';
import { getReferencePost } from '../../lib/reference';
import FavoriteButton from '../../components/FavoriteButton';
export const metadata:Metadata={title:'Acerca',description:'Conoce el propósito, alcance y funcionamiento de SIDAA Finanzas.'};
export default async function AboutPage(){
  const post=await getReferencePost();
  return <main tabIndex={-1} id="contenido-principal" className="site-main"><h1>Acerca de SIDAA</h1>
    <p className="site-lead">Una plataforma para comprender y organizar las finanzas personales.</p>
    <div className="experience-grid">
      <article className="card experience-card"><h2>Qué puedes hacer</h2><p>Registrar ingresos y gastos, consultar el historial y revisar el balance de cada mes. Los movimientos pertenecen a tu cuenta.</p></article>
      <article className="card experience-card"><h2>Preferencias y avisos</h2><p>Elige el tema visual y recibe avisos cuando se actualicen tus movimientos en otra sesión.</p><FavoriteButton /></article>
    </div>
    <section className="card reference-post" aria-labelledby="reference-title"><h2 id="reference-title">Publicación de referencia externa</h2><p>Fuente: <a href="https://jsonplaceholder.typicode.com/posts/1">JSONPlaceholder</a>. Contenido de referencia; no es asesoramiento financiero.</p>
      {post.ok?<><h3>{post.title}</h3><p>{post.body}</p></>:<p role="status">{post.error}</p>}
    </section>
  </main>;
}
