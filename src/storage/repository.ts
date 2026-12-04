import type { Album, Journal, Memory } from '../models'

// A remote implementation must enforce ownership and visibility on the server.
export interface JournalRepository {
  list(): Promise<Journal>
  save(memory: Memory, album?: Album): Promise<void>
  setFavorite(id: string, favorite: boolean): Promise<void>
  remove(id: string): Promise<void>
}
