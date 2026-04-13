import { useEffect, useState } from 'react'
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

export function useCollection(name, count = 30) {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(
      collection(db, name),
      orderBy('timestamp', 'desc'),
      limit(count)
    )
    const unsub = onSnapshot(
      q,
      snap => {
        setDocs(snap.docs.map(d => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      err => {
        console.error('Firestore error', name, err)
        setLoading(false)
      }
    )
    return unsub
  }, [name, count])

  return { docs, loading }
}
