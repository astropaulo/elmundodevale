import { newId, type Media } from '../models'
import type { MediaProvider } from './provider'

const imageTypes = /\.(avif|bmp|gif|heic|heif|jpe?g|png|webp)$/i
const videoTypes = /\.(m4v|mov|mp4|ogv|webm)$/i

async function importMedia(file: File): Promise<Media> {
  const isImage = file.type.startsWith('image/') || imageTypes.test(file.name)
  const isVideo = file.type.startsWith('video/') || videoTypes.test(file.name)
  if (!isImage && !isVideo) throw new Error(`«${file.name}» no tiene un formato de imagen o vídeo compatible.`)
  const blob = isImage ? await optimizePhoto(file) : file
  return { id: newId(), kind: isImage ? 'image' : 'video', name: file.name, blob }
}

async function optimizePhoto(file: File) {
  // Keep animation, transparency, and small originals when the conversion would be larger.
  if (file.type === 'image/gif') return file
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(`No pudimos abrir «${file.name}». Prueba exportarla como JPG, PNG o WebP.`)
  }
  try {
    if (file.size < 400_000 && Math.max(bitmap.width, bitmap.height) <= 2000) return file
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d')
    if (!context) return file
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const result = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', .85))
    return result && (scale < 1 || result.size < file.size) ? result : file
  } finally {
    bitmap.close()
  }
}

export const localMediaProvider: MediaProvider = {
  importFile: importMedia,
  resolve(media, view) {
    if (media.kind === 'video' && view === 'thumbnail') return { src: media.thumbnail }
    if (media.blob) {
      const src = URL.createObjectURL(media.blob)
      return { src, poster: media.thumbnail, release: () => URL.revokeObjectURL(src) }
    }
    return {
      src: view === 'thumbnail' ? media.thumbnail ?? media.url : media.url,
      poster: media.kind === 'video' ? media.thumbnail : undefined,
    }
  },
}
