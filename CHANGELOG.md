# CHANGELOG — Express Aires del Sur

Registro de cambios trazable mediante identificadores `R#`.

## [R6] — 2026-12-03 · Google Analytics 4 (`G-KR7T7F2BEF`) y Eventos Orgánicos
- **R6 [Add]:** Instalada la etiqueta oficial de Google Analytics 4 (`G-KR7T7F2BEF`) en el `<head>` de `index.html`.
- **R6 [Add]:** Añadida función `trackEvent()` en `js/app.js` para registrar automáticamente cambios de vista SPA (`page_view`), apertura de productos (`view_item`), agregados al carrito (`add_to_cart`) y clics a WhatsApp/TikTok (`whatsapp_click`, `tiktok_click`).

## [R5] — 2026-12-03 · Catálogo de 16 Carritos (`landing-ads`), Botones Transparentes y Contraste Suavizado
- **R5 [Add]:** Descargadas las 79 imágenes WebP reales de los **16 vehículos/carritos infantiles** desde `jcrd3v/landing-ads` en `assets/img/carros/` e integrados como categoría `carros` (54 productos totales, 24 en oferta navideña).
- **R5 [Add]:** Sección dedicada en `#inicio` (`#coleccion-carros` + `#cars-grid`) mostrando todos los 16 carros con clonación DOM, filtro `Carritos` en Catálogo y bloque de ofertas de carros en `#ofertas`.
- **R5 [Add]:** Cambio interactivo de imagen por color dentro del modal de detalle para los carritos (`parseColors` extendido con `:rutaImagen`).
- **R5 [Update]:** Botones `.btn-bell` (Agregar) ahora son transparentes por defecto y se pintan en azul marino al pasar el cursor (`:hover` / `:focus-visible`).
- **R5 [Update]:** Reducido el contraste brusco de las imágenes sobre fondos oscuros: vitrina del Hero en cristal ahumado translúcido (`.showcase__item` + `.showcase__frame`) y sección Destacados (`.section--festive`) en fondo perlado suave.

## [R4] — 2026-12-03 · Refinamiento Formal-Navideño, Carritos a Batería y SEO Técnico
- **R4 [Update]:** Refinamiento visual Formal-Navideño en `css/styles.css`: suavizado `--red` a burdeos (`#9b1c2c`) reservado solo a detalles festivos; precios en carbón oscuro (`#0f172a`), ahorro en verde esmeralda (`#047857`), botones `.btn-bell` en azul marino corporativo con hover verde pino y encabezados de página sobrios.
- **R4 [Add]:** Banner promocional de la campaña vigente **Carritos a Batería para Niños · Colección Navidad** con CTA a WhatsApp (`+51 996 006 144`) y video de TikTok.
- **R4 [Add]:** Bloque de **Guía de Compra Navideña / Preguntas Frecuentes (FAQ)** con `<details>` y `<summary>` para contenido de valor e indexación SEO.
- **R4 [Update]:** SEO On-Page y semántica en `index.html`: un único `<h1>` con keyword local (*Electrodomésticos en Arequipa*), `<h2>` en vistas secundarias, `<title>` y `<meta name="description">` optimizados, `canonical`, Open Graph, Twitter Card, Schema.org JSON-LD (`ElectronicsStore`), `fetchpriority="high"` en Hero y `width`/`height`/`decoding="async"` en las 38 imágenes del catálogo.
- **R4 [Update]:** Optimización de nieve en `js/app.js` (menos partículas en móvil y pausa automática vía `visibilitychange`).
- **R4 [Add]:** Creados `robots.txt` y `sitemap.xml` en la raíz del proyecto para Netlify y Google Search Console.

## [R3] — 2026-11-12 · Ubicación exacta en Plataforma Comercial Siglo XX (Avelino)
- **R3 [Update]:** Desambiguado el mapa de Google Maps hacia las coordenadas exactas del C.C. Siglo XX / Plataforma Comercial Siglo XX en el Avelino (`-16.42622, -71.53770`, zoom `17`) y añadido botón directo *Abrir en Google Maps*.
- **R3 [Update]:** Precisado el texto de dirección en Nosotros, Contáctanos, Ubicación y pie de página como `C.C. Siglo XX, Stand 1051-1052 (Plataforma Comercial Siglo XX · Avelino), José Luis Bustamante y Rivero, Arequipa`.

## [R2] — 2026-11-12 · Ubicación exacta, horario, 7 tiendas y TikTok
- **R2 [Add]:** Ícono SVG de TikTok (`#i-tiktok`) y botón/enlace a `@expressairesdelsur` (`https://www.tiktok.com/@expressairesdelsur/video/7566426729774992658`) colocado al costado de WhatsApp en barra superior, Contáctanos, Ubicación, pie de página y barra flotante (`.social-float`).
- **R2 [Update]:** Domicilio fiscal exacto (`Arequipa: C.C. Siglo XX Stand 1051-1052, José Luis Bustamante y Rivero`) y mapa `iframe` apuntando a esa ubicación.
- **R2 [Update]:** Horario unificado a `Todos los días: 9:00 a.m. – 8:00 p.m.` en barra superior, Contáctanos, Ubicación y pie de página.
- **R2 [Update]:** Sección Nosotros ampliada para destacar las **7 tiendas** en total con distintos artículos en venta.

## [R1] — 2026-11-12 · Versión inicial navideña
- **R1 [Add]:** Separación estricta de responsabilidades en `index.html`, `css/styles.css` y `js/app.js` (cero strings HTML en JS).
- **R1.1 [Add]:** Estructura SPA con navegación por hash (`#inicio`, `#ofertas`, `#catalogo`, `#nosotros`, `#contactanos`, `#ubicacion`), cabecera pegajosa y menú móvil responsive.
- **R1.2 [Add]:** Catálogo completo de 38 productos en 6 categorías (`lavadoras`, `refrigeradoras`, `televisores`, `audio`, `cocina`, `ventiladores`) con filtros por categoría, buscador, interruptor "Solo ofertas" y ordenamiento.
- **R1.3 [Add]:** Vista de Ofertas Navideñas con 17 productos rebajados agrupados por categoría y vitrina/destacados en Inicio.
- **R1.4 [Add]:** Modal `<dialog>` de detalle al hacer clic en cualquier imagen: muestra foto a un costado y stock, precio, ahorro, dimensiones, colores disponibles, garantía y características al otro.
- **R1.5 [Add]:** Carrito lateral persistente en `localStorage` con envío directo de pedido por WhatsApp al `996 006 144` (sin pasarela de pago).
- **R1.6 [Add]:** Efectos navideños: nieve en `<canvas>`, luces en cabecera, gorro en el logo, trineo con renos, esferas colgantes en CSS, cuenta regresiva a Navidad y botones de compra con cascabeles animados + sonido Web Audio API.
- **R1.7 [Add]:** Vistas informativas de Nosotros, Contáctanos (formulario con envío a WhatsApp) y Ubicación (Google Maps embebido).
- **R1.8 [Add]:** Tipografía comercial (`Poppins`) combinada con acentos navideños (`Mountains of Christmas`), animaciones reveal y soporte `prefers-reduced-motion`.
