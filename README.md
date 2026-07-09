# DragonMart — E-commerce Medieval (1342)

Plataforma académica de comercio electrónico ambientada en un "Internet Medieval". Los usuarios pueden explorar, añadir al carrito y simular la compra de **dragones** y **artículos de magia**.

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | HTML5, CSS3 (responsive), JavaScript Vanilla |
| Backend | Node.js + Express |
| Base de datos | MongoDB Atlas (NoSQL) |

## Estructura del proyecto

```
Examen_Programacion_Web/
├── public/                 # Frontend estático
│   ├── index.html          # Catálogo
│   ├── carrito.html        # Checkout
│   ├── css/styles.css
│   └── js/
│       ├── api.js          # Peticiones al backend
│       ├── carrito.js      # Estado local + cálculos
│       ├── catalogo.js     # Vista catálogo
│       └── checkout.js     # Proceso de compra
├── server/
│   ├── index.js            # Entrada Express
│   ├── config/
│   │   ├── db.js           # Conexión MongoDB
│   │   └── constants.js    # Impuestos, envíos, colecciones
│   ├── controllers/        # Lógica de negocio
│   ├── routes/             # Rutas API REST
│   └── seed/seedData.js    # Datos de ejemplo
├── .env.example
└── package.json
```

## Colecciones MongoDB

### `articulos` (esquema flexible)

Documentos de tipo **dragon** o **magia** con campos comunes y específicos:

```json
// Dragón
{
  "tipo": "dragon",
  "nombre": "Merlín Escamas de Plata",
  "precioOro": 12000,
  "stock": 1,
  "disponible": true,
  "requiereLicenciaMagica": true,
  "habilidades": ["vuelo", "fuego azul"],
  "edad": 320,
  "peligrosidad": 9,
  "temperaturaFuego": 1800
}

// Objeto mágico
{
  "tipo": "magia",
  "nombre": "Poción de Invisibilidad",
  "precioOro": 180,
  "ingredientes": ["musgo lunar", "polvo de hada"],
  "duracionEfecto": 30,
  "efecto": "invisibilidad"
}
```

### `ventas` (historial de transacciones)

```json
{
  "fecha": "2026-05-26T...",
  "comprador": { "nombre": "Sir Lancelot", "nivelMagia": 7 },
  "items": [...],
  "metodoEnvio": "paloma",
  "subtotal": 500,
  "impuestoRey": 50,
  "costoEnvio": 15,
  "total": 565,
  "estado": "completada"
}
```

## Requisitos técnicos demostrados

| Concepto | Dónde se usa |
|----------|----------------|
| **Strings, Numbers, Booleans, Arrays, Objects** | `articulosController.js`, `ventasController.js`, `carrito.js`, `catalogo.js` |
| **Operadores aritméticos** | Cálculo de subtotal, impuesto 10%, envío (`calcularTotales`) |
| **Operadores relacionales y lógicos** | Validación de stock, licencia mágica, peligrosidad (`validarCondicionesCompra`) |
| **Asignación compuesta `stock -= cantidad`** | `ventasController.js` al confirmar venta |
| **NoSQL flexible** | Mismos documentos con campos distintos según `tipo` |

## Instalación paso a paso

### 1. Clonar / abrir el proyecto e instalar dependencias

```bash
cd Examen_Programacion_Web
npm install
```

### 2. Configurar MongoDB Atlas

1. Crea una cuenta en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Crea un **cluster gratuito** (M0).
3. En **Database Access**, crea un usuario con contraseña.
4. En **Network Access**, añade tu IP (o `0.0.0.0/0` solo para desarrollo académico).
5. En **Connect → Drivers**, copia la cadena de conexión.
6. Crea el archivo `.env` desde el ejemplo:

```bash
cp .env.example .env
```

Edita `.env` y pega tu URI (reemplaza usuario, password y nombre de BD):

```
MONGODB_URI=mongodb+srv://TU_USUARIO:TU_PASSWORD@cluster0.xxxxx.mongodb.net/dragonmart?retryWrites=true&w=majority
PORT=3000
```

### 3. Poblar la base de datos

```bash
npm run seed
```

### 4. Iniciar el servidor

```bash
npm start
# o con recarga automática:
npm run dev
```

Abre en el navegador: **http://localhost:3000**

## API REST

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/salud` | Estado del servidor |
| GET | `/api/articulos` | Listar artículos (`?tipo=dragon`) |
| GET | `/api/articulos/:id` | Un artículo por ID |
| POST | `/api/articulos` | Crear artículo |
| GET | `/api/ventas` | Historial de ventas |
| POST | `/api/ventas` | Registrar compra |

### Ejemplo: registrar venta

```bash
curl -X POST http://localhost:3000/api/ventas \
  -H "Content-Type: application/json" \
  -d '{
    "comprador": { "nombre": "Morgana", "nivelMagia": 6 },
    "metodoEnvio": "paloma",
    "items": [{ "articuloId": "ID_DEL_ARTICULO", "cantidad": 1 }]
  }'
```

## Flujo de compra

1. El usuario navega el catálogo y añade productos al carrito (localStorage).
2. En el carrito se calculan subtotal, impuesto del Rey (10%) y envío.
3. Al confirmar, el frontend envía `POST /api/ventas`.
4. El backend valida stock y licencias, decrementa stock (`stock -= cantidad`) y guarda en `ventas`.

## Próximos pasos sugeridos (ampliación académica)

- [ ] Página de historial de ventas en el frontend
- [ ] Panel de administración para crear artículos
- [ ] Autenticación básica de usuarios
- [ ] Imágenes SVG personalizadas por producto

---

*Proyecto académico — Programación Web · Año 1342 del Internet Medieval*
