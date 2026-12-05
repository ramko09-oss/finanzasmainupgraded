export async function getReferencePost(fetcher:typeof fetch=fetch){
  try {
    const response=await fetcher('https://jsonplaceholder.typicode.com/posts/1',{next:{revalidate:3600},signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw new Error('Fuente no disponible');
    const data:unknown=await response.json();
    if(!data||typeof data!=='object'||!('title' in data)||!('body' in data)||typeof data.title!=='string'||typeof data.body!=='string')throw new Error('Formato inválido');
    return {ok:true as const,title:data.title,body:data.body};
  }catch{return {ok:false as const,error:'La publicación externa no está disponible en este momento. Puedes seguir usando tus finanzas.'};}
}
