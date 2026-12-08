import { useEffect, useState } from 'react'

const fold = text => text.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
export default function UserList({ requestKey = 0 }) {
  const [institutions, setInstitutions] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  useEffect(() => {
    const request = new AbortController()
    const timeout = setTimeout(() => {
      setError('El directorio está tardando demasiado. Puedes volver a actualizarlo.')
      setStatus('error')
      request.abort()
    }, 20000)
    async function load() {
      setStatus('loading')
      try {
        const response = await fetch('/referencias/entidades', { signal: request.signal, credentials: 'omit' })
        if (!response.ok) throw new Error(`El directorio no está disponible (HTTP ${response.status}).`)
        const data = await response.json()
        if (!request.signal.aborted) { setInstitutions(data); setStatus('ready') }
      } catch (e) {
        if (request.signal.aborted) return
        setError(e instanceof TypeError ? 'Revisa la conexión y vuelve a actualizar el directorio.' : e.message)
        setStatus('error')
      } finally { clearTimeout(timeout) }
    }
    load()
    return () => { clearTimeout(timeout); request.abort() }
  }, [requestKey])
  const term = fold(query.trim())
  const visible = institutions.filter(item => fold(`${item.name} ${item.country} ${item.key}`).includes(term))
  return <section aria-label="Fuentes financieras" aria-busy={status === 'loading'}>
    <h2>Fuentes financieras</h2><p className="view-subtitle">Instituciones recopiladas por <a href="https://frankfurter.dev/">Frankfurter</a>.</p>
    {status === 'loading' && <p role="status">Cargando instituciones…</p>}
    {status === 'error' && <p role="alert">{error}</p>}
    {institutions.length > 0 && <>
      <label className="directory-search">Buscar institución o país<input className="input-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Nombre, sigla o país" /></label>
      <p role="status">{visible.length ? `${visible.length} instituciones` : 'Sin coincidencias. Prueba con otra sigla o país.'}</p>
      <ul className="directory-users">{visible.map(item => <li className="card directory-user" key={item.key}><div>
        <a href={item.url}><strong>{item.name}</strong></a><p>{[item.key, item.country].filter(Boolean).join(' · ')}</p>
      </div></li>)}</ul>
    </>}
  </section>
}
