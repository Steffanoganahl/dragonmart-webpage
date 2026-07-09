# Cursor garra de dragón

- `dragon-hand-32.png` — cursor activo (32×32, máximo que exigen Chrome/Firefox/Safari)
- `dragon-hand-48.png` — respaldo opcional

Si subes tu propio cursor: PNG de **32×32** px, **fondo transparente** (no blanco), punta de la garra arriba-izquierda.

Si el PNG original tiene fondo blanco, ejecuta desde la raíz del proyecto:

```bash
python3 scripts/quitar-fondo-cursor.py
```

Reemplaza `dragon-hand-cursor.png` (original) o los `-32`/`-48` y recarga con Cmd+Shift+R.
