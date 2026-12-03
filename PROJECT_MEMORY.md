# PROJECT_MEMORY — Express Aires del Sur · Tienda Navideña

> Documento vivo de contexto. Actualizar **antes** de cada cambio complejo.
> Toda modificación se rastrea con identificadores `R#` (ver sección 8).

---

## 1. Visión general
Página web de ventas de **tecnología y artículos para el hogar** con temática **navideña**
para la tienda **Express Aires del Sur**. Sin pasarela de pago: el carrito genera un pedido
y redirige a **WhatsApp (+51 996 006 144)** para solicitar información/compra.

## 2. Arquitectura
- **Tipo:** SPA estática (Single Page App) sin build, sin frameworks.
- **Separación estricta de responsabilidades** (regla del usuario):
  - `index.html` → TODO el markup (incluidas las 38 tarjetas de producto y `<template>`s).
  - `css/styles.css` → TODO el estilo y animaciones.
  - `js/app.js` → SOLO comportamiento. **Prohibido** generar HTML con strings en JS;
    se usan `cloneNode()` de nodos existentes y `<template>` definidos en el HTML.
- **Fuente de verdad de productos:** las tarjetas `.product-card` del `#catalog-grid`
  (atributos `data-*`). JS construye un `Map` de productos a partir del DOM al iniciar.
- **Enrutado:** por `location.hash` (`#inicio`, `#ofertas`, `#catalogo`, `#nosotros`,
  `#contactanos`, `#ubicacion`). Cada vista es un `<section data-view="...">`.

```
index.html ──(data-* en tarjetas)──► app.js: buildProductRegistry()
     │                                   ├─ Router (hash → vista)
     │                                   ├─ Catalog (filtrar / buscar / ordenar)
     │                                   ├─ Offers (clona ofertas → vista Ofertas + Destacados)
     │                                   ├─ Detail (<dialog> ficha completa)
     │                                   ├─ Cart (localStorage + <template> + WhatsApp)
     │                                   └─ Effects (nieve, sonido cascabel, countdown, reveal)
     └─ styles.css (tema navideño, responsive, reduced-motion)
```

## 3. Stack tecnológico
| Capa | Tecnología |
|---|---|
| Markup | HTML5 semántico, `<dialog>`, `<template>`, SVG sprite inline |
| Estilos | CSS3 (custom properties, grid, flex, keyframes, `clamp()`) |
| Lógica | JavaScript ES2020 vanilla (sin dependencias) |
| Audio | Web Audio API (cascabel sintetizado, sin archivos de audio) |
| Persistencia | `localStorage` (carrito y preferencias de sonido/nieve) |
| Mapa | Google Maps embed (`iframe`) |

## 4. Estructura de archivos
```
pagina_express/
├── index.html
├── robots.txt
├── sitemap.xml
├── css/styles.css
├── js/app.js
├── assets/
│   ├── img/
│   │   ├── carros/  ← 79 imágenes WebP de los 16 modelos de carritos (de jcrd3v/landing-ads)
│   │   └── *.png    ← 38 productos de electrodomésticos + logos
│   └── ref/         ← referencias navideñas del usuario (NO se usan en la web)
├── PROJECT_MEMORY.md
└── CHANGELOG.md
```

## 5. Modelo de datos (tarjeta de producto)
```html
<article class="product-card"
  data-id="lav-01"            data-category="lavadoras|refrigeradoras|televisores|audio|cocina|ventiladores"
  data-offer="true|false"     data-price="1049"   data-old-price="1299"
  data-stock="12"             data-dimensions="60 × 63 × 98 cm"
  data-colors="Nombre:#hex|Nombre2:#hex"          data-warranty="..."
  data-features="A|B|C"       data-description="...">
```
Nombre, marca, spec e imagen se leen de los elementos visibles de la tarjeta
(`.product-card__name`, `__brand`, `__spec`, `img`) para no duplicar datos.

### Catálogo actual (54 productos · 24 en oferta navideña)
| Categoría | IDs | Ofertas |
|---|---|---|
| Lavadoras | lav-01 … lav-07 | lav-01, lav-03, lav-05 |
| Refrigeradoras | ref-01 … ref-06 | ref-01, ref-03, ref-05 |
| Televisores | tv-01 … tv-07 | tv-01, tv-03, tv-05 |
| Audio y parlantes | aud-01 … aud-07 | aud-01, aud-03, aud-05, aud-07 |
| Cocina (ollas) | coc-01 … coc-06 | coc-02, coc-04 |
| Ventiladores | ven-01 … ven-05 | ven-02, ven-04 |
| Carritos a batería | car-01 … car-16 | car-01, car-03, car-09, car-11, car-12, car-13, car-16 |

## 6. Estado actual de la implementación
| Módulo | Estado |
|---|---|
| R1.1 Estructura SPA + navegación (6 vistas, menú móvil) | ✅ Implementado |
| R1.2 Catálogo con filtros, búsqueda, orden, solo-ofertas | ✅ Implementado |
| R1.3 Ofertas navideñas agrupadas + destacados en inicio | ✅ Implementado |
| R1.4 Panel de detalle (dialog imagen + ficha lateral) | ✅ Implementado |
| R1.5 Carrito persistente + pedido por WhatsApp | ✅ Implementado |
| R1.6 Efectos navideños (nieve, renos, bolas, luces, cascabeles, countdown) | ✅ Implementado |
| R1.7 Nosotros / Contáctanos (→WhatsApp) / Ubicación (mapa) | ✅ Implementado |
| R1.8 Tipografía de ventas + responsive + reduced-motion | ✅ Implementado |
| R2 Ubicación exacta, horario, 7 tiendas en Nosotros y TikTok junto a WhatsApp | ✅ Implementado |
| R3 Precisión geográfica del mapa en Plataforma Comercial Siglo XX (Avelino) | ✅ Implementado |
| R4 Refinamiento visual Formal-Navideño, Banner Carritos a Batería, FAQ y SEO técnico (95+ Lighthouse) | ✅ Implementado |
| R5 Catálogo completo de 16 Carritos (`landing-ads`), botones Agregar transparentes (pintan al hover) y contraste suavizado de imágenes | ✅ Implementado |
| R6 Integración de Google Analytics 4 (`G-KR7T7F2BEF`) y eventos orgánicos (vistas SPA, carrito, WhatsApp) | ✅ Implementado |
| Pasarela de pago | ⛔ Fuera de alcance (futuro) |

## 7. Dependencias clave
| Dependencia | Uso | Tipo |
|---|---|---|
| Google Fonts: **Poppins** | Tipografía de ventas (cuerpo, precios, botones) | CDN |
| Google Fonts: **Mountains of Christmas** | Acentos navideños puntuales | CDN |
| Google Maps embed | Vista Ubicación (Plataforma Comercial Siglo XX - Avelino, `-16.42622,-71.53770`) | iframe |
| WhatsApp `wa.me` | Pedido del carrito / contacto / campaña carritos (`+51 996 006 144`) | Enlace externo |
| TikTok `@expressairesdelsur` | Canal social junto a WhatsApp (`tiktok.com/@expressairesdelsur/video/7566426729774992658`) | Enlace externo |
| Schema.org JSON-LD + `robots.txt` + `sitemap.xml` | Indexación local SEO (`ElectronicsStore`, Arequipa) | Nativo |
| Google Analytics 4 (`G-KR7T7F2BEF`) | Medición de tráfico orgánico, vistas SPA, carrito y clics a WhatsApp | CDN (`gtag.js`) |
| *(ninguna librería JS)* | — | — |

### ⚠️ Pendientes por confirmar con el cliente
- Precios, stock y medidas son **referenciales** (estimados a partir de las imágenes).
- Marca de `ollas4`, `ollas5`, `ollas6` (hoy "Express Home") y `ventilador5` (hoy "Turbo Pro").
- Medida exacta de `tv6` (LG NANO, asumido 55").

## 8. Registro de requerimientos (R#)
| ID | Descripción | Estado |
|---|---|---|
| R1 | Tienda navideña de tecnología para el hogar (HTML/CSS/JS separados) | ✅ |
| R1.1 | Estructura SPA y menú principal (inicio, ofertas, catálogo, nosotros, contáctanos, ubicación) | ✅ |
| R1.2 | Catálogo por categorías con precio normal y oferta | ✅ |
| R1.3 | Ofertas navideñas con breve descripción (precio, litros/kg/pulgadas) | ✅ |
| R1.4 | Detalle al hacer clic en imagen: stock, costo, dimensiones, colores, descripción | ✅ |
| R1.5 | Carrito → mensaje de WhatsApp al 996 006 144 | ✅ |
| R1.6 | Efectos navideños: nieve, renos, cascabeles, bolas, luces | ✅ |
| R1.7 | Vistas Nosotros, Contáctanos, Ubicación | ✅ |
| R1.8 | Tipografía de ventas, diseño amplio, animado y responsive | ✅ |
| R2 | Domicilio fiscal C.C. Siglo XX Stand 1051-1052, horario todos los días 9 am–8 pm, 7 tiendas en Nosotros, mapa exacto y logo/enlace TikTok junto a WhatsApp | ✅ |
| R3 | Mapa y dirección desambiguados a C.C. Siglo XX (Plataforma Comercial Siglo XX / Avelino, `-16.42622,-71.53770`) | ✅ |
| R4 | Refinamiento visual Formal-Navideño (bajar rojo en productos/precios), banner Carritos a Batería, Guía de Compra/FAQ, SEO técnico completo (`<h1>` único, JSON-LD, OG, `robots.txt`, `sitemap.xml`) y optimización de nieve/imágenes | ✅ |
| R5 | Integración de los 16 carritos infantiles de `jcrd3v/landing-ads` (79 imágenes locales, sección completa en Inicio + categoría en Catálogo/Ofertas + cambio de foto por color en detalle), botones Agregar transparentes con pintado en hover y contraste suavizado en vitrina/destacados | ✅ |
| R6 | Integración de Google Analytics 4 (`G-KR7T7F2BEF`) con eventos personalizados (`page_view` SPA, `view_item`, `add_to_cart`, `whatsapp_click`) | ✅ |
