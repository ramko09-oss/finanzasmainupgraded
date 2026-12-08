import { useState } from 'react'
import UserList from '../components/UserList.jsx'
import Timer from '../components/Timer.tsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function DirectoryView({ signedIn = false }) {
  const [requestKey, setRequestKey] = useState(0)
  const [showTimer, setShowTimer] = useState(false)
  useDocumentTitle('Directorio de referencia | SIDAA Finanzas')
  return <section className="view view-active directory-view" aria-label="Directorio financiero">
    <div className="view-header"><div><h1>Directorio de referencia</h1><p className="view-subtitle">Busca un banco central u organismo y abre la página donde publica sus datos.</p></div>
      <a className="btn btn-sm" href={signedIn ? '#dashboard' : '#auth'}>{signedIn ? 'Volver al dashboard' : 'Iniciar sesión'}</a>
    </div>
    <div className="card directory-content"><UserList requestKey={requestKey} />
      <div className="directory-toolbar"><button className="btn" onClick={() => setRequestKey(value => value + 1)}>Actualizar directorio</button>
        <button className="btn" aria-pressed={showTimer} onClick={() => setShowTimer(value => !value)}>{showTimer ? 'Ocultar tiempo' : 'Mostrar tiempo de consulta'}</button>{showTimer && <Timer />}
      </div>
    </div>
  </section>
}
