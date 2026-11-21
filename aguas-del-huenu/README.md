# Aguas del Hueñu — Sitio web de venta del loteo

Sitio estático (HTML + CSS + JS, sin build). Abre `index.html` en el navegador.
El mapa 3D, las fuentes y las imágenes satelitales necesitan internet.

## Estructura

```
aguas-del-huenu/
├── index.html        ← Página de venta (todas las secciones)
├── galeria.html      ← Galería con filtros y visor
├── style.css         ← Estilos (paleta y tipografía en :root)
├── script.js         ← Menú, animaciones, selector de lotes, FAQ, formulario → WhatsApp
├── mapa3d.js         ← Mapa 3D (MapLibre GL + relieve + satélite)
├── lotes.js          ← Polígonos de los 33 lotes + ESTADO DE CADA LOTE (editar aquí)
├── proyecto.html, masterplan.html, entorno.html, ubicacion.html, faq.html, contacto.html
│                     ← Redirecciones a la sección equivalente de index.html (links antiguos)
├── img/              ← Imágenes (logo-white.png / logo-dark.png / favicon.png / ortofoto-predio.jpg …)
└── docs/brochure.pdf ← Brochure descargable
```

## Marcar un lote como reservado o vendido

Al final de `lotes.js`:

```js
window.AH_LOTE_INFO = {
  3:  { estado: 'Reservado' },
  12: { estado: 'Vendido' },
};
```

El estado aparece en el popup del mapa y en las tarjetas de lotes. Los lotes vendidos
dejan de aparecer en el selector del formulario de contacto.

## Fuentes de los datos

- Polígonos de lotes y servidumbres: `KMZ SPS ROL 1453-47.kmz`
- Superficies: Minuta de deslindes, Toposur (sept. 2025)
- Subdivisión: Certificado SAG N° 2931/2025 · Roles: Certificado SII N° 1001257
- Distancias y plan por etapas: Plan de negocio (dic. 2025)
- Relieve: AWS Terrain Tiles (Mapzen) · Imagen satelital: Esri World Imagery
- Fotografías del entorno: Francisco Bedeschi (francisco@bedeschi.info)

## Contacto técnico

El Jimmy
