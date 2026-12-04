import type { Media } from '../models'
import { localMediaProvider } from './localMedia'

export type MediaView = 'full' | 'thumbnail'

export interface MediaResource {
  src?: string
  poster?: string
  release?: () => void
}

export interface MediaProvider {
  importFile(file: File): Promise<Media>
  resolve(media: Media, view: MediaView): MediaResource | Promise<MediaResource>
}

export const mediaProvider: MediaProvider = localMediaProvider
