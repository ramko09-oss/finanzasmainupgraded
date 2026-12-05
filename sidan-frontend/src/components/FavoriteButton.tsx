'use client';
import { useState } from 'react';
export default function FavoriteButton(){
  const [favorite,setFavorite]=useState(false);
  return <button className="btn" type="button" aria-pressed={favorite} onClick={()=>setFavorite(value=>!value)}>{favorite?'Quitar de favoritos':'Agregar a favoritos'}</button>;
}
