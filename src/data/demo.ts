import { demoVideo, photo } from '../media/assets'
import type { CategoryId, Journal, Memory, Place } from '../models'
import { photoAlbum, photoExamples } from './photoExamples'

export const places: Record<string, Place> = {
  maitencillo: { name: 'Maitencillo', latitude: -32.65, longitude: -71.44 },
  atacama: { name: 'San Pedro de Atacama', latitude: -22.9087, longitude: -68.1997 },
  tunquen: { name: 'Tunquén', latitude: -33.276, longitude: -71.66 },
  santiago: { name: 'Santiago', latitude: -33.442, longitude: -70.652 },
  valdivia: { name: 'Valdivia', latitude: -39.814, longitude: -73.245 },
  osorno: { name: 'Parque Vicente Pérez Rosales', latitude: -41.106, longitude: -72.49 },
  cajon: { name: 'Cajón del Maipo', latitude: -33.679, longitude: -70.11 },
}

export const categories: { id: CategoryId; title: string; short: string; cover: string; intro: string; description: string }[] = [
  { id: 'olas', title: 'Entre olas', short: 'Sal, espuma y calma', cover: 'orilla',
    intro: 'Siempre hay un poquito de mar al que volver.',
    description: 'Mañanas de remo, tardes con sal en el pelo y atardeceres que invitan a quedarse un ratito más.' },
  { id: 'cerros', title: 'Entre cerros y aventuras', short: 'Senderos que se quedan conmigo', cover: 'volcan',
    intro: 'Arriba, el mundo se ve un poquito distinto.',
    description: 'Caminatas, volcanes, escalada y rápel. Cada álbum guarda el camino, lo que apareció en él y las ganas de volver.' },
  { id: 'curiosidad', title: 'Una mente curiosa', short: 'Libros e ideas para llevar', cover: 'biblioteca',
    intro: 'Aquí guardo lo que me hace decir «¿y si…?».',
    description: 'Recortes de diario, libros, noticias insólitas y preguntas que merecen un margen ancho.' },
  { id: 'corazones', title: 'Corazones escondidos', short: 'Un museo de bolsillo', cover: 'corazon-de-piedra',
    intro: 'El suelo también guarda sorpresas.',
    description: 'Piedritas con forma de corazón, encontradas por casualidad y guardadas aquí con el lugar y la historia de cada una.' },
  { id: 'aves', title: '¡Mira, son dos!', short: 'El gusto de mirar hacia arriba', cover: 'dos-aves',
    intro: 'Dos alas por aquí, dos más por allá.',
    description: 'Aves que cruzan juntas y coincidencias pequeñas que hacen que un día cualquiera merezca quedarse en el álbum.' },
]

const examples: Omit<Memory, 'example' | 'visibility' | 'favorite'>[] = [
  { id: 'mar-dorado', title: 'Un mar de oro', description: 'Una escena de SUP al caer la tarde. El reflejo del sol dibuja un camino breve sobre el agua.', category: 'olas', date: '2025-02-14', place: places.maitencillo, albumId: 'pacifico',
    media: photo('paddle-atardecer', 'Una persona sobre una tabla de paddle frente a un atardecer dorado') },
  { id: 'luna', title: 'Como en otro planeta', description: 'Crestas de sal, arcilla y montañas violetas. Una escena inspirada en el Valle de la Luna, en el desierto de Atacama.', category: 'cerros', date: '2025-01-22', place: places.atacama, albumId: 'desierto',
    media: photo('valle-de-la-luna', 'Piedras rojizas del desierto de Atacama y montañas al fondo') },
  { id: 'primer-corazon', title: 'Un corazón en la arena', description: 'En esta pequeña historia de ejemplo, la marea deja un corazón rosado entre granitos de arena. Había que mirar dos veces para verlo.', category: 'corazones', date: '2024-12-30', place: places.tunquen,
    media: photo('corazon-de-piedra', 'Piedrita rosa con forma de corazón sobre roca húmeda') },
  { id: 'tiempo-libros', title: 'La hora de los libros', description: 'Un rincón imaginado para las tardes lentas, cuando la luz se queda un rato entre los estantes. ¿Qué libro te llevarías de aquí?', category: 'curiosidad', date: '2024-12-12', place: places.santiago, curiosityKind: 'Reflexión', albumId: 'recortes',
    media: photo('biblioteca', 'Biblioteca de madera con una ventana soleada y estantes llenos de libros') },
  { id: 'dos-alas', title: 'Dos en el cielo', description: 'Dos aves atraviesan juntas un pedacito de cielo. La clase de escena que se celebra con un «¡Mira, son dos!».', category: 'aves', date: '2024-11-17', place: places.valdivia,
    media: photo('dos-aves', 'Dos aves de alas blancas en vuelo contra un cielo celeste') },
  { id: 'volcan-blanco', title: 'Un volcán de nieve', description: 'El perfil blanco de un volcán se recorta sobre un lago y un bosque siempre verde. Una escena inspirada en el sur de Chile.', category: 'cerros', date: '2024-10-21', place: places.osorno, albumId: 'cumbres',
    media: photo('volcan', 'Volcán nevado detrás de un lago y un bosque verde') },
  { id: 'orilla-lenta', title: 'Donde rompe la espuma', description: 'Un pequeño estudio de la orilla, entre la espuma y la arena.', category: 'olas', date: '2024-09-28', place: places.tunquen, albumId: 'pacifico',
    media: [...photo('orilla', 'Espuma de olas turquesas sobre arena clara'), ...demoVideo('orilla', 'Olas en movimiento')] },
  { id: 'sendero-largo', title: 'El camino más largo', description: 'Una mochila color cobre y una huella que se pierde entre las piedras. Un ejemplo de cómo guardar una aventura junto con su ruta.', category: 'cerros', date: '2024-08-25', place: places.cajon, albumId: 'cumbres',
    media: photo('sendero', 'Una persona con mochila anaranjada sigue un sendero de montaña') },
  { id: 'notas-margen', title: 'Leer con un lápiz cerca', description: 'Una idea para el cuaderno: dejar una hoja doblada y anotar una frase, una pregunta y una palabra que te gustaría volver a encontrar.', category: 'curiosidad', date: '2024-07-10', curiosityKind: 'Reflexión', albumId: 'recortes', media: photo('libro-y-lapiz', 'Dos libros abiertos y un lápiz descansan junto a la ventana') },
  { id: 'aves-curiosas', title: 'Preguntas bajo las alas', description: '¿Por qué algunas aves viajan juntas? Un recorte de radio en español sobre las grullas y sus formaciones. ¿Qué cambia cuando vuelan en grupo?', category: 'curiosidad', date: '2024-05-08', curiosityKind: 'Ciencia', albumId: 'recortes', link: 'https://cadenaser.com/castillalamancha/2025/10/21/volando-voy-volando-vengo-ser-toledo/', media: [] },
  { id: 'cuarzo-claro', title: 'Un corazón de cuarzo', description: 'Una piedrita blanca y dos conchas dibujan una pequeña constelación en la arena.', category: 'corazones', date: '2024-04-20', place: places.maitencillo,
    media: photo('cuarzo', 'Cuarzo blanco con forma de corazón en la arena') },
  { id: 'corazon-verde', title: 'Corazón entre el musgo', description: 'En este ejemplo, una piedra oscura asoma entre el musgo y las agujas del camino.', category: 'corazones', date: '2024-03-16',
    media: photo('musgo', 'Una piedra oscura con forma de corazón en un suelo de bosque') },
  { id: 'aves-orilla', title: 'Dos por la orilla', description: 'Un par de siluetas sigue la espuma como si supiera adónde va el mar.', category: 'aves', date: '2024-02-04', place: places.tunquen,
    media: photo('aves-en-la-orilla', 'Dos aves vuelan juntas sobre una playa del Pacífico') },
]

export const demoJournal: Journal = {
  memories: [
    ...examples.map<Memory>(memory => ({
      ...memory, example: true, visibility: 'public', favorite: ['mar-dorado', 'primer-corazon', 'dos-alas'].includes(memory.id),
    })),
    ...photoExamples,
  ],
  albums: [
    { id: 'pacifico', title: 'Postales del Pacífico' },
    { id: 'desierto', title: 'Un viaje al desierto' },
    { id: 'cumbres', title: 'Entre cumbres' },
    { id: 'recortes', title: 'Notas al margen' },
    ...(photoExamples.length ? [photoAlbum] : []),
  ],
}
