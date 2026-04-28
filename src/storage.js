// Polyfill perquè el component (escrit per a l'entorn d'artifacts de Claude)
// funcioni en un navegador normal. Persistim les dades a localStorage.
if (typeof window !== 'undefined' && !window.storage) {
  window.storage = {
    async get(key) {
      const v = localStorage.getItem(key)
      if (v === null) return null
      return { key, value: v, shared: false }
    },
    async set(key, value) {
      localStorage.setItem(key, value)
      return { key, value, shared: false }
    },
    async delete(key) {
      localStorage.removeItem(key)
      return { key, deleted: true, shared: false }
    },
    async list(prefix) {
      const keys = []
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i)
        if (k && (!prefix || k.startsWith(prefix))) keys.push(k)
      }
      return { keys, prefix, shared: false }
    },
  }
}
