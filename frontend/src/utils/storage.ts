export function readStorage(key: string): unknown {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : null
  } catch { return null }
}

export function writeStorage(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* The active session still works. */ }
}
