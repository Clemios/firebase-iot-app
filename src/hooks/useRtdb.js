import { useEffect, useState } from 'react'
import { ref, onValue } from 'firebase/database'
import { rtdb } from '../firebase'

export function useRtdb(path) {
  const [data, setData] = useState(undefined)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const r = ref(rtdb, path)
    const unsub = onValue(
      r,
      snap => {
        setData(snap.val())
        setLoading(false)
      },
      err => {
        console.error('RTDB error', path, err)
        setLoading(false)
      }
    )
    return unsub
  }, [path])

  return { data, loading }
}
