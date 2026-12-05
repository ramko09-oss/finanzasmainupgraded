export interface CatalogPost {userId:number;id:number;title:string;body:string}
export interface CatalogPage {items:CatalogPost[];total:number}
export async function getExperiences(page:number,signal?:AbortSignal):Promise<CatalogPage>{
  if(!Number.isInteger(page)||page<1)throw new Error('Página inválida');
  const response=await fetch(`https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=6`,{signal});
  if(!response.ok)throw new Error('No se pudieron cargar las publicaciones. Intenta nuevamente.');
  const data:unknown=await response.json();
  if(!Array.isArray(data)||!data.every(p=>p&&typeof p.id==='number'&&typeof p.userId==='number'&&typeof p.title==='string'&&typeof p.body==='string'))throw new Error('La fuente devolvió datos con un formato inesperado.');
  const header=Number(response.headers.get('x-total-count'));
  return {items:data as CatalogPost[],total:header>0?header:(page-1)*6+data.length+(data.length===6?1:0)};
}
