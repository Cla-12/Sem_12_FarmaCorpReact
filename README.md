# FarmaCorp · Semana 12

Migración inicial del frontend del parcial a React. Conserva la marca visible
FarmaSalud Perú, los recursos gráficos y los estilos de las pantallas migradas.

## Ejecutar en Windows

Con Node.js 22.12 o posterior de la serie 22, abre PowerShell dentro de la carpeta
del proyecto y ejecuta:

```powershell
npm ci
npm run dev
```

Abre la URL que imprime Vite. Para comprobar la compilación usa `npm run build`.

## Arquitectura

| Ubicación | Responsabilidad |
| --- | --- |
| `src/main.jsx` | Monta React y habilita la navegación. |
| `src/App.jsx` | Relaciona cada ruta con su pantalla, título y hoja de estilos. |
| `src/pages/` | Inicio, Catálogo, Alerta, Ubicación, Acceso y Delivery. |
| `src/components/` | Encabezado y navegación compartidos, tarjeta de producto y formulario de acceso. |
| `src/hooks/` | `useTitulo` actualiza el título del navegador con un efecto al cambiar de pantalla. |
| `src/api/` | Cliente HTTP y funciones de acceso y pedidos. |
| `src/data/` | Catálogo referencial del parcial. |
| `src/styles/` | Hojas de estilo del parcial adaptadas por pantalla. |
| `src/utils/` | Tarifa, formato monetario y almacenamiento de sesión. |
| `public/img/` | Imágenes del parcial. |

En `/catalogo`, App elige Catalogo. La página filtra sus productos con
`useState`, los recorre con `.map()` y entrega cada producto a ProductoCard
mediante props. El botón agrega el producto al carrito. El hook `useCarrito` conserva la selección con un efecto, y Delivery muestra las cantidades y los importes.

## Integración pendiente con Node

Copia `.env.example` a `.env.local` cuando tengas el backend. La variable
`VITE_API_URL` indica la URL base de la API. Las rutas propuestas aquí son:

| Solicitud | Contrato |
| --- | --- |
| POST `/auth/login` | JSON con correo y contrasena. Devuelve `{ token, usuario: { rol } }`. |
| POST `/auth/registro` | JSON con nombre, correo y contrasena. Devuelve éxito HTTP al crear la cuenta. |
| POST `/pedidos` | Multipart con nombre, direccion, medicamentos, dni_entrega, celular_entrega, receta obligatoria cuando la selección la requiera y requiere_frio cuando esté marcado. Usa token Bearer y devuelve `{ codigo }`. |

Las validaciones de los formularios están implementadas en el frontend. Los
envíos requieren una API operativa. El backend deberá validar los datos,
autorizar cada operación y recalcular la tarifa en el servidor.

## Demostración de la Semana 12

Ejecuta `npm ci` y `npm run dev`. Sin configurar `VITE_API_URL`, Acceso
permite entrar con cuentas ficticias, como cliente@demo.test con contraseña farma-demo. Crea un pedido como cliente desde el
carrito, consúltalo en Mis pedidos y simula su pago. Cierra sesión para entrar
como administrador, empleado o cajero y revisar el mismo pedido local.

El almacenamiento de demostración vive en el navegador. Usa datos ficticios.
La aplicación no guarda DNI, celular, archivos de receta ni datos de tarjeta
en la demostración. La tarifa es S/ 6 y sube a S/ 16 con refrigeración.

| Pantalla del parcial | React |
| --- | --- |
| Panel | `/panel`, creación presencial y edición. El administrador puede cambiar el estado y eliminar pedidos sin pago. |
| Caja | `/caja`, búsqueda por código o nombre y cobro simulado. |
| Consulta y actualización | `/consulta` y `/actualizar/:codigo`. |
| Pago y comprobante | `/pago/:codigo` y `/comprobante/:codigo`. |
| Orientación | Sección desplegable en Inicio. |

La demostración cubre el flujo principal del frontend. La integración con
Neon, los turnos reales, la verificación y el cierre de caja del parcial, y
la pasarela de pagos quedan pendientes del backend. Cuando se configura
`VITE_API_URL`, se desactiva el modo de demostración.
