import { demoJournal } from '../data/demo'
import { photoAlbum, photoExamples } from '../data/photoExamples'
import { isAvailableMedia } from '../media/assets'
import type { Album, Memory } from '../models'
import type { JournalRepository } from './repository'

const stores = ['memories', 'albums']
let connection: Promise<IDBDatabase> | undefined

function upgradeDemoPhotos(transaction: IDBTransaction) {
  const memories = transaction.objectStore('memories')
  const request: IDBRequest<Memory[]> = memories.getAll()
  if (photoExamples.length) {
    transaction.objectStore('albums').add(photoAlbum)
    photoExamples.forEach(memory => memories.add(memory))
  }
  const examples = new Map(demoJournal.memories.map(memory => [memory.id, memory]))
  request.onsuccess = () => {
    const stored = request.result
    const hadBundledPhotos = stored.some(memory => memory.example && memory.media.some(item =>
      item.kind === 'image' && !item.blob && item.url,
    ))
    if (hadBundledPhotos) return
    for (const memory of stored) {
      const example = examples.get(memory.id)
      if (!example || !memory.example || memory.media.length || !example.media.length) continue
      if (memory.title !== example.title || memory.description !== example.description
        || memory.date !== example.date || memory.category !== example.category) continue
      memories.put({ ...memory, media: example.media })
    }
  }
}

function openDatabase() {
  if (!connection) {
    connection = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('el-mundo-de-vale', 2)
      request.onupgradeneeded = event => {
        if (event.oldVersion === 1) {
          upgradeDemoPhotos(request.transaction!)
          return
        }
        if (event.oldVersion !== 0) return
        const memories = request.result.createObjectStore('memories', { keyPath: 'id' })
        const albums = request.result.createObjectStore('albums', { keyPath: 'id' })
        demoJournal.memories.forEach(memory => memories.add(memory))
        demoJournal.albums.forEach(album => albums.add(album))
      }
      request.onsuccess = () => {
        const db = request.result
        db.onversionchange = () => {
          db.close()
          connection = undefined
        }
        resolve(db)
      }
      request.onerror = () => reject(request.error)
    }).catch(error => {
      connection = undefined
      throw error
    })
  }
  return connection
}

function requestResult<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function settled(transaction: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error ?? new Error('Guardado interrumpido'))
  })
}

async function write(operation: (transaction: IDBTransaction) => void) {
  const db = await openDatabase()
  const transaction = db.transaction(stores, 'readwrite')
  const completed = settled(transaction)
  try {
    operation(transaction)
  } catch (error) {
    transaction.abort()
    await completed.catch(() => {})
    throw error
  }
  await completed
}

export const journalRepository: JournalRepository = {
  async list() {
    const db = await openDatabase()
    const tx = db.transaction(stores, 'readonly')
    const [memories, albums] = await Promise.all([
      requestResult<Memory[]>(tx.objectStore('memories').getAll()),
      requestResult<Album[]>(tx.objectStore('albums').getAll()),
    ])
    return {
      memories: memories
        .map(memory => memory.example && !memory.media.every(isAvailableMedia)
          ? { ...memory, media: memory.media.filter(isAvailableMedia) }
          : memory)
        .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'es')),
      albums,
    }
  },
  save(memory, album) {
    return write(tx => {
      if (album) tx.objectStore('albums').put(album)
      tx.objectStore('memories').put(memory)
    })
  },
  setFavorite(id, favorite) {
    return write(tx => {
      const store = tx.objectStore('memories')
      const request = store.get(id)
      request.onsuccess = () => {
        const memory: Memory | undefined = request.result
        if (memory) store.put({ ...memory, favorite })
      }
    })
  },
  remove(id) {
    return write(tx => { tx.objectStore('memories').delete(id) })
  },
}
