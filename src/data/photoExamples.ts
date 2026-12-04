import { photo } from '../media/assets'
import type { Album, Memory } from '../models'

export const photoAlbum: Album = { id: 'fotos-de-la-demostracion', title: 'Fotos de la demostración' }

const moments: Omit<Memory, 'example' | 'visibility' | 'favorite' | 'albumId'>[] = [
  {
    id: 'demo-caminata-noviembre',
    title: 'Del cielo estrellado a la cumbre',
    description: 'Cuatro fotografías entre la noche, el amanecer y la cima.',
    category: 'cerros',
    date: '2026-11-28',
    media: [
      ...photo('noche-estrellada', 'Una persona bajo un cielo estrellado en la montaña'),
      ...photo('sendero-con-linterna', 'Equipo iluminado en un sendero de noche'),
      ...photo('amanecer-en-los-cerros', 'Una persona junto a las rocas al amanecer'),
      ...photo('grupo-en-la-cumbre', 'Un grupo se reúne en una cumbre rocosa'),
    ],
  },
  {
    id: 'demo-orilla-noviembre',
    title: 'Una mañana en la orilla',
    description: 'Una fotografía del agua, la arena y los cerros de fondo.',
    category: 'olas',
    date: '2026-11-29',
    media: [
      ...photo('manana-en-la-playa', 'Una persona en la orilla, con los cerros al fondo'),
    ],
  },
  {
    id: 'demo-celebracion-colores',
    title: 'Una celebración de colores',
    description: 'Dos fotografías con lápices de colores, regalos y una celebración al aire libre.',
    category: 'curiosidad',
    date: '2026-12-02',
    curiosityKind: 'Reflexión',
    media: [
      ...photo('tarde-de-colores', 'Una persona ordena lápices de colores sobre un mantel estampado'),
      ...photo('luces-de-cumpleanos', 'Una persona con los brazos en alto junto a regalos al aire libre'),
    ],
  },
]

export const photoExamples: Memory[] = moments.filter(memory => memory.media.length > 0).map(memory => ({
  ...memory,
  albumId: photoAlbum.id,
  favorite: false,
  visibility: 'public',
  example: true,
}))
