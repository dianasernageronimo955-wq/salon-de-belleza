# 🌸 BELLA STUDIO

Sistema web del salón de belleza con página pública y panel administrativo.

## Archivos

| Archivo | Descripción |
|---|---|
| `index.html` | Página pública: servicios, probador, reservas, historial y recompensas. |
| `admin.html` | Panel administrativo con las 14 tablas del sistema. |
| `db.js` | Definición de tablas, datos iniciales y almacenamiento local compartido. |
| `database/salon_de_belleza.sql` | Script SQL para MySQL/MariaDB (XAMPP). |

## Cómo usarlo

1. Abre `index.html` en el navegador para ver la página pública.
2. Entra a **Panel** (en el menú) o abre `admin.html` para administrar las tablas.
3. En el panel puedes crear, editar, buscar y eliminar registros, además de exportar/importar los datos en JSON.

> Los datos del panel y de las reservas se guardan en `localStorage`, es decir, en el navegador de cada dispositivo.

## Tablas del sistema

| Tabla | Información |
|---|---|
| `clientes` | Datos personales y celular |
| `usuarios` | Acceso al sistema |
| `roles` | Administrador, recepcionista y estilista |
| `servicios` | Nombre, precio y duración |
| `trabajadores` | Datos de estilistas |
| `horarios` | Turnos y disponibilidad |
| `citas` | Reservas y estados |
| `historial_tratamientos` | Servicios realizados |
| `puntos_clientes` | Saldo de puntos |
| `movimientos_puntos` | Puntos ganados y utilizados |
| `recompensas` | Premios y descuentos |
| `canjes` | Recompensas utilizadas |
| `fotos_clientes` | Fotografías autorizadas |
| `productos` | Inventario del salón |

La página pública está conectada con estas tablas:

- Al **reservar** se crea o actualiza el cliente, se registra la cita, se suman 10 puntos y se guarda el movimiento de puntos.
- **Mi belleza** consulta las citas y el saldo de puntos del cliente por su celular.
- **Premios** muestra el nivel (Bronce, Plata u Oro) según el saldo.

## Base de datos MySQL / XAMPP

### Opción 1: phpMyAdmin

1. Inicia **Apache** y **MySQL** desde el panel de XAMPP.
2. Abre <http://localhost/phpmyadmin>.
3. Pestaña **Importar** → selecciona `database/salon_de_belleza.sql` → **Continuar**.

### Opción 2: línea de comandos

```bash
C:\xampp\mysql\bin\mysql.exe -u root -p < database/salon_de_belleza.sql
```

El script crea la base `salon_de_belleza`, las 14 tablas con sus relaciones, una vista `vista_citas` y datos de demostración.

## Seguridad

- Las contraseñas del script y del panel están en texto plano **solo como demostración**.
- En un sistema real se deben usar contraseñas con hash (bcrypt / `password_hash()`), un backend con autenticación y una base de datos en el servidor.
- GitHub Pages solo aloja archivos estáticos; para usar MySQL en línea se necesita un hosting con PHP/Node y base de datos.
