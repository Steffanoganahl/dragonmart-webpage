# Imágenes de productos — DragonMart

Coloca aquí las imágenes generadas (PNG o WebP recomendado, ~400×400 px).

## Nombres de archivo (deben coincidir con el seed)

| Archivo | Producto |
|---------|----------|
| `fafnir-timido.png` | Fafnir el Tímido (dragón joven) |
| `merlin-escamas-plata.png` | Merlín Escamas de Plata (dragón anciano) |
| `goblin-montado.png` | Goblin Montado |
| `pocion-invisibilidad.png` | Poción de Invisibilidad |
| `pergamino-rayo.png` | Pergamino de Rayo |
| `anillo-traduccion.png` | Anillo de Traducción Universal |

## Después de guardar las imágenes

```bash
npm run seed
```

Eso actualiza MongoDB con las rutas correctas. Si no quieres borrar ventas, solo actualiza el campo `imagen` en Atlas.

## Ideas de prompt (Gemini / estilo medieval)

- **Fafnir:** "Ilustración medieval de un dragón verde pequeño y tímido, estilo pergamino, fondo neutro, sin texto"
- **Merlín:** "Dragón plateado anciano y majestuoso, arte de manuscrito medieval, detallado"
- **Goblin:** "Goblin montado en una cabra, humorístico, estilo grabado medieval"
- **Poción:** "Botella de vidrio con líquido brillante violeta, etiqueta antigua, mesa de alquimia"
- **Pergamino:** "Pergamino enrollado con runas y chispas eléctricas, estilo fantasía 1342"
- **Anillo:** "Anillo de oro con gema azul, brillo mágico, fondo oscuro elegante"
