# El mundo de Vale

Un pedacito del mundo, tal como yo lo veo.

Un cuaderno personal en español para guardar fotos, vídeos, aventuras y pequeñas maravillas. El primer borrador incluye recuerdos ficticios marcados como ejemplos. La demo de GitHub Pages incluye fotografías WebP, miniaturas y el álbum **Fotos de la demostración**. Los originales JPEG y los vídeos de `public/media/` se conservan en la copia local. Las fotos y vídeos importados desde el editor se guardan en el navegador.

## Abrir el cuaderno en tu computador

Instala Node.js 22.12 o posterior. Desde la raíz del proyecto, ejecuta:

```sh
npm ci
npm run dev
```

Abre la dirección que indique Vite, normalmente `http://127.0.0.1:5173/`. Para revisar la compilación de producción:

```sh
npm run build
npm run preview
```

`npm run check` verifica los tipos de TypeScript.

## Guardar tus recuerdos desde el teléfono

Pulsa **Nuevo recuerdo**, elige fotos o vídeos y completa el título, la categoría y la fecha. Puedes añadir un lugar, crear un álbum, marcar un favorito y elegir quién podría ver el recuerdo. En **Vista previa** puedes revisar el contenido antes de guardarlo. Para editarlo o eliminarlo, ábrelo en **Mi súper álbum**.

- Arrastra una miniatura hasta su nueva posición para reordenar las fotos y los vídeos. El primer archivo es la portada.
- **Privado** es la opción inicial. En el modo local, los recuerdos privados se encuentran en **Mi súper álbum**. Los públicos también aparecen en el inicio, en los universos y, si tienen coordenadas, en el mapa.
- IndexedDB conserva recuerdos y archivos en el perfil de navegador y en la dirección exacta que estás visitando. Las visitas desde otro navegador, perfil u origen comienzan con los ejemplos. El modo privado del navegador, limpiar los datos del sitio o pasar de localhost a GitHub Pages afecta el acceso a lo que guardaste. El selector de visibilidad organiza el modo local y cualquier persona con acceso al mismo perfil puede abrir el álbum.
- Para usar **Mi mapa**, elige un lugar sugerido o añade la latitud y longitud en grados decimales. Un recuerdo también puede tener un nombre de lugar sin aparecer en el mapa.
- Para vídeos, MP4 con H.264 o WebM ofrecen buena compatibilidad. La reproducción de MOV y la importación de HEIC dependen del navegador. Se generan imágenes WebP más livianas cuando conviene y se conservan los vídeos originales.

## Personalizar textos y fotografías

Puedes editar o eliminar los ejemplos desde el sitio. Para cambiar lo que ve cada visitante al abrirlo por primera vez:

- **Recuerdos, álbumes, lugares y universos** se definen en [src/data/demo.ts](src/data/demo.ts). Las fechas usan el formato `AAAA-MM-DD`. La colección de ejemplo se copia a IndexedDB la primera vez que se abre el sitio. Un perfil limpio permite probar nuevos ejemplos sin afectar tu cuaderno.
- **Fotos de ejemplo y portadas** viven en `public/media/`. Los archivos WebP de esta carpeta forman parte de la compilación pública. Conserva los nombres si reemplazas archivos. Las variantes `-mini.webp` se usan en tarjetas y Polaroids. El panorama del inicio usa `costa-pacifico.webp` y `costa-movil.webp`. [Home.tsx](src/pages/Home.tsx) y [Layout.tsx](src/components/Layout.tsx) contienen los textos del inicio y del encabezado.
- **Composición y movimiento** se editan en [styles.css](src/styles.css) y [animations.css](src/animations.css). Las animaciones respetan la preferencia de movimiento reducido.
- **Mapa** usa datos de [Natural Earth](https://www.naturalearthdata.com/) simplificados por QGIS. El mapa vectorial está incluido con el sitio y sus lugares, desplazamiento y zoom funcionan sin solicitar teselas a terceros. Las licencias de las tipografías están en [public/fonts](public/fonts).

<details>
<summary>Dirección de las imágenes de ejemplo</summary>

Las escenas fotográficas ilustrativas se crearon con el generador de imágenes integrado de OpenAI. Las fotografías aportadas para la demostración se reúnen en un álbum aparte. Los tres encargos de generación fueron los siguientes.

1. Un panorama de la costa chilena del Pacífico, con montañas entre la neblina, olas turquesas y espacio despejado a la izquierda. Luz suave, tonos de película y una textura sutil de papel.
2. Ocho escenas independientes de un diario de viaje en Chile. Remo al atardecer, el Valle de la Luna, una piedra rosa con forma de corazón, una biblioteca antigua, dos aves, un volcán nevado, espuma en la arena y una caminata de montaña.
3. Cuatro escenas de detalle para las colecciones. Un cuarzo en forma de corazón, una piedra oscura entre musgo, dos aves sobre la playa y libros abiertos junto a una ventana.

</details>

## Publicar en GitHub Pages

1. Sube el proyecto a un repositorio de GitHub con rama `main`. GitHub Free permite usar Pages con repositorios públicos. Mantén tus recuerdos personales en el navegador o en un almacenamiento privado cuando conectes Supabase.
2. En **Settings → Pages → Build and deployment**, selecciona **GitHub Actions** como fuente.
3. Sube los cambios de `public/media/` a `main` o ejecuta manualmente **Publicar en GitHub Pages** desde **Actions**. El [workflow](.github/workflows/pages.yml) publica los WebP y verifica la portada, las miniaturas y el visor en escritorio y móvil.
4. Abre la URL que devuelve el despliegue. La configuración relativa de Vite y la navegación por fragmentos permiten usar la raíz de Pages o la subcarpeta de un repositorio.

Consulta la [guía de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) y la [guía de despliegue de Vite](https://vite.dev/guide/static-deploy.html).

## Conectar Supabase más adelante

La interfaz [JournalRepository](src/storage/repository.ts) permite cambiar el almacenamiento en [App.tsx](src/App.tsx). La implementación actual está en [indexedDb.ts](src/storage/indexedDb.ts). Los modelos de datos viven en [models.ts](src/models.ts) y el contrato de importación y lectura en [src/media/provider.ts](src/media/provider.ts). El proveedor local mantiene los Blob de IndexedDB. Un adaptador futuro para Storage o Drive puede implementar el mismo contrato y devolver URL de lectura autorizadas.

1. Crea un proyecto de Supabase y configura Auth para la cuenta de Valentina. Autoriza las URL del desarrollo local y de GitHub Pages. Inyecta la URL y la clave **publicable** por variables de Vite. La compilación web hace visibles esas variables, por lo que las claves de servicio deben permanecer en el servidor. [Supabase Auth](https://supabase.com/docs/guides/auth)
2. Define tablas para álbumes, recuerdos y archivos, con IDs y un `owner_id` vinculado a la cuenta. Asigna `private` por defecto en la base y en el formulario. Activa RLS y limita la escritura al propietario. Para lectura de visitantes concede acceso expreso solo a recuerdos públicos y a metadatos de álbumes que tengan recuerdos públicos. Las ubicaciones siguen siendo opcionales y obedecen a la misma visibilidad. [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
3. Usa un bucket privado y objetos bajo rutas de propietario y recuerdo. En el repositorio remoto, convierte los `Blob` en subidas y guarda su ruta, los metadatos y la asociación con el recuerdo. Emite URLs firmadas de corta duración después de comprobar los permisos de lectura. Prevé limpieza de archivos si falla la escritura del recuerdo y al eliminarlo. [Control de acceso de Storage](https://supabase.com/docs/guides/storage/security/access-control)
4. Conecta el adaptador solo tras configurar una sesión y ocultar las acciones de administración a visitantes. Mantén la creación de álbum y recuerdo como una operación de base de datos. Separa los favoritos del visitante de las publicaciones del propietario cuando haya cuentas. Para migrar, muestra qué entradas locales se subirán y aplica la visibilidad privada de partida.
5. Verifica con una sesión de Valentina, otra cuenta y una visita anónima antes de habilitar la publicación real. Incluye accesos directos a archivos, ubicaciones y álbumes, cambios de público a privado y actualizaciones desde dos dispositivos.

El backend habilitará la autenticación, el control real de permisos, el guardado remoto, la sincronización entre dispositivos, la migración del cuaderno local y el acceso de visitantes a publicaciones compartidas. La compilación estática por sí sola muestra los contenidos de ejemplo y cada navegador conserva su propio cuaderno.
