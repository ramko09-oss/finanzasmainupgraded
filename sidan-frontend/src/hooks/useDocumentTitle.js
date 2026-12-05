import { useEffect } from 'react'

export default function useDocumentTitle(title, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const previous = document.title
    document.title = title
    // No sobrescribir los metadatos que Next ya aplicó a la siguiente página.
    return () => { if (document.title === title) document.title = previous }
  }, [title, enabled])
}
