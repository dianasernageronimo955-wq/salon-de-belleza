-- ============================================================
-- BELLA STUDIO - Base de datos del salón de belleza
-- Motor: MySQL / MariaDB (XAMPP)
-- Uso:   mysql -u root -p < database/salon_de_belleza.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS salon_de_belleza
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE salon_de_belleza;

SET FOREIGN_KEY_CHECKS = 0;
DROP VIEW  IF EXISTS vista_citas;
DROP TABLE IF EXISTS movimientos_puntos;
DROP TABLE IF EXISTS canjes;
DROP TABLE IF EXISTS fotos_clientes;
DROP TABLE IF EXISTS historial_tratamientos;
DROP TABLE IF EXISTS citas;
DROP TABLE IF EXISTS horarios;
DROP TABLE IF EXISTS puntos_clientes;
DROP TABLE IF EXISTS recompensas;
DROP TABLE IF EXISTS servicios;
DROP TABLE IF EXISTS trabajadores;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS clientes;
DROP TABLE IF EXISTS productos;
SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------
-- 1. roles: Administrador, recepcionista y estilista
-- ------------------------------------------------------------
CREATE TABLE roles (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(50)  NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2. usuarios: acceso al sistema
-- ------------------------------------------------------------
CREATE TABLE usuarios (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  nombre_usuario VARCHAR(50)  NOT NULL UNIQUE,
  correo         VARCHAR(120) NULL,
  clave          VARCHAR(255) NOT NULL,
  rol_id         INT          NOT NULL,
  activo         TINYINT(1)   NOT NULL DEFAULT 1,
  ultimo_acceso  DATETIME     NULL,
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. clientes: datos personales y celular
-- ------------------------------------------------------------
CREATE TABLE clientes (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  nombre           VARCHAR(80)  NOT NULL,
  apellido         VARCHAR(80)  NULL,
  dni              VARCHAR(8)   NULL UNIQUE,
  celular          VARCHAR(9)   NOT NULL,
  correo           VARCHAR(120) NULL,
  fecha_nacimiento DATE         NULL,
  direccion        VARCHAR(200) NULL,
  creado_en        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_clientes_celular (celular)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4. servicios: nombre, precio y duración
-- ------------------------------------------------------------
CREATE TABLE servicios (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  nombre           VARCHAR(100)  NOT NULL UNIQUE,
  descripcion      VARCHAR(255)  NULL,
  precio           DECIMAL(10,2) NOT NULL,
  duracion_minutos INT           NOT NULL,
  activo           TINYINT(1)    NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 5. trabajadores: datos de estilistas
-- ------------------------------------------------------------
CREATE TABLE trabajadores (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(80)  NOT NULL,
  apellido      VARCHAR(80)  NULL,
  celular       VARCHAR(9)   NULL,
  correo        VARCHAR(120) NULL,
  especialidad  VARCHAR(120) NULL,
  fecha_ingreso DATE         NULL,
  activo        TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 6. horarios: turnos y disponibilidad
-- ------------------------------------------------------------
CREATE TABLE horarios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  trabajador_id INT         NOT NULL,
  dia_semana    ENUM('Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo') NOT NULL,
  hora_inicio   TIME        NOT NULL,
  hora_fin      TIME        NOT NULL,
  disponible    TINYINT(1)  NOT NULL DEFAULT 1,
  CONSTRAINT fk_horarios_trabajador FOREIGN KEY (trabajador_id) REFERENCES trabajadores(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 7. citas: reservas y estados
-- ------------------------------------------------------------
CREATE TABLE citas (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id    INT      NOT NULL,
  trabajador_id INT      NULL,
  servicio_id   INT      NOT NULL,
  fecha         DATE     NOT NULL,
  hora          TIME     NOT NULL,
  estado        ENUM('Pendiente','Confirmada','Atendida','Cancelada','No asistió')
                NOT NULL DEFAULT 'Pendiente',
  observaciones TEXT     NULL,
  creado_en     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_citas_fecha (fecha, hora),
  CONSTRAINT fk_citas_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_citas_trabajador FOREIGN KEY (trabajador_id) REFERENCES trabajadores(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_citas_servicio FOREIGN KEY (servicio_id) REFERENCES servicios(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 8. historial_tratamientos: servicios realizados
-- ------------------------------------------------------------
CREATE TABLE historial_tratamientos (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  cita_id        INT           NULL,
  cliente_id     INT           NOT NULL,
  trabajador_id  INT           NULL,
  servicio_id    INT           NOT NULL,
  fecha          DATE          NOT NULL,
  precio_cobrado DECIMAL(10,2) NULL,
  observaciones  TEXT          NULL,
  CONSTRAINT fk_historial_cita FOREIGN KEY (cita_id) REFERENCES citas(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_historial_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_historial_trabajador FOREIGN KEY (trabajador_id) REFERENCES trabajadores(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_historial_servicio FOREIGN KEY (servicio_id) REFERENCES servicios(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 9. puntos_clientes: saldo de puntos
-- ------------------------------------------------------------
CREATE TABLE puntos_clientes (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id     INT      NOT NULL UNIQUE,
  saldo          INT      NOT NULL DEFAULT 0,
  nivel          ENUM('Bronce','Plata','Oro') NOT NULL DEFAULT 'Bronce',
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_puntos_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 10. recompensas: premios y descuentos
-- ------------------------------------------------------------
CREATE TABLE recompensas (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  nombre            VARCHAR(100)  NOT NULL,
  descripcion       VARCHAR(255)  NULL,
  puntos_requeridos INT           NOT NULL,
  descuento         DECIMAL(5,2)  NOT NULL DEFAULT 0,
  activo            TINYINT(1)    NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 11. movimientos_puntos: puntos ganados y utilizados
-- ------------------------------------------------------------
CREATE TABLE movimientos_puntos (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT          NOT NULL,
  puntos     INT          NOT NULL,
  tipo       ENUM('Ganado','Usado') NOT NULL,
  motivo     VARCHAR(200) NULL,
  cita_id    INT          NULL,
  fecha      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mov_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_mov_cita FOREIGN KEY (cita_id) REFERENCES citas(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 12. canjes: recompensas utilizadas
-- ------------------------------------------------------------
CREATE TABLE canjes (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id    INT      NOT NULL,
  recompensa_id INT      NOT NULL,
  puntos_usados INT      NOT NULL,
  fecha         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado        ENUM('Pendiente','Entregado','Cancelado') NOT NULL DEFAULT 'Pendiente',
  CONSTRAINT fk_canjes_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_canjes_recompensa FOREIGN KEY (recompensa_id) REFERENCES recompensas(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 13. fotos_clientes: fotografías autorizadas
-- ------------------------------------------------------------
CREATE TABLE fotos_clientes (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id         INT          NOT NULL,
  url                VARCHAR(500) NOT NULL,
  autorizado         TINYINT(1)   NOT NULL DEFAULT 0,
  fecha_autorizacion DATE         NULL,
  subido_en          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_fotos_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 14. productos: inventario del salón
-- ------------------------------------------------------------
CREATE TABLE productos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(100)  NOT NULL,
  categoria    VARCHAR(60)   NULL,
  precio       DECIMAL(10,2) NULL,
  stock        INT           NOT NULL DEFAULT 0,
  stock_minimo INT           NOT NULL DEFAULT 0,
  proveedor    VARCHAR(120)  NULL,
  activo       TINYINT(1)    NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Vista de apoyo: citas con nombres completos
-- ------------------------------------------------------------
CREATE VIEW vista_citas AS
SELECT c.id,
       CONCAT(cl.nombre, ' ', IFNULL(cl.apellido, '')) AS cliente,
       cl.celular,
       IFNULL(CONCAT(t.nombre, ' ', IFNULL(t.apellido, '')), 'Por asignar') AS trabajador,
       s.nombre AS servicio,
       s.precio,
       c.fecha,
       c.hora,
       c.estado
FROM citas c
JOIN clientes cl   ON cl.id = c.cliente_id
JOIN servicios s   ON s.id = c.servicio_id
LEFT JOIN trabajadores t ON t.id = c.trabajador_id;

-- ============================================================
-- DATOS DE DEMOSTRACIÓN
-- ============================================================
INSERT INTO roles (id, nombre, descripcion) VALUES
  (1, 'Administrador', 'Acceso total al sistema.'),
  (2, 'Recepcionista', 'Gestiona citas, clientes y pagos.'),
  (3, 'Estilista', 'Consulta su agenda y registra tratamientos.');

INSERT INTO usuarios (id, nombre_usuario, correo, clave, rol_id, activo, ultimo_acceso) VALUES
  (1, 'admin', 'admin@bellastudio.pe', 'admin123', 1, 1, '2026-12-01 09:15:00'),
  (2, 'recepcion', 'recepcion@bellastudio.pe', 'recepcion123', 2, 1, '2026-12-01 10:40:00'),
  (3, 'estilista', 'carla@bellastudio.pe', 'estilo123', 3, 1, '2026-11-30 16:20:00');

INSERT INTO clientes (id, nombre, apellido, dni, celular, correo, fecha_nacimiento, direccion, creado_en) VALUES
  (1, 'María', 'Torres', '45678912', '987654321', 'maria@correo.com', '1995-04-12', 'Jr. Dos de Mayo 245, Huánuco', '2026-11-15 09:30:00'),
  (2, 'Lucía', 'Ramírez', '41234567', '912345678', 'lucia@correo.com', '1990-08-23', 'Av. Universitaria 120, Huánuco', '2026-11-20 14:10:00'),
  (3, 'Ana', 'Flores', '40123456', '998877665', 'ana@correo.com', '2000-01-15', 'Calle Tarapacá 88, Huánuco', '2026-11-25 11:05:00');

INSERT INTO servicios (id, nombre, descripcion, precio, duracion_minutos, activo) VALUES
  (1, 'Corte de cabello', 'Cortes modernos y personalizados.', 25.00, 45, 1),
  (2, 'Tinte y coloración', 'Renueva tu imagen con nuevos colores.', 80.00, 120, 1),
  (3, 'Manicure', 'Cuidado y diseños para tus uñas.', 30.00, 45, 1),
  (4, 'Pedicure', 'Cuidado completo de tus pies.', 35.00, 50, 1),
  (5, 'Maquillaje', 'Maquillaje para ocasiones especiales.', 60.00, 60, 1),
  (6, 'Mechas balayage', 'Iluminación natural y degradada.', 120.00, 150, 1);

INSERT INTO trabajadores (id, nombre, apellido, celular, correo, especialidad, fecha_ingreso, activo) VALUES
  (1, 'Carla', 'Mendoza', '987111222', 'carla@bellastudio.pe', 'Coloración y cortes', '2022-03-01', 1),
  (2, 'Rosa', 'Paredes', '987333444', 'rosa@bellastudio.pe', 'Manicure y pedicure', '2023-06-15', 1),
  (3, 'Diego', 'Salazar', '987555666', 'diego@bellastudio.pe', 'Barbería y cortes', '2024-01-10', 1);

INSERT INTO horarios (id, trabajador_id, dia_semana, hora_inicio, hora_fin, disponible) VALUES
  (1, 1, 'Lunes', '09:00:00', '17:00:00', 1),
  (2, 1, 'Martes', '09:00:00', '17:00:00', 1),
  (3, 1, 'Miércoles', '09:00:00', '17:00:00', 1),
  (4, 2, 'Jueves', '10:00:00', '18:00:00', 1),
  (5, 2, 'Viernes', '10:00:00', '18:00:00', 1),
  (6, 3, 'Sábado', '09:00:00', '14:00:00', 1);

INSERT INTO citas (id, cliente_id, trabajador_id, servicio_id, fecha, hora, estado, observaciones, creado_en) VALUES
  (1, 1, 1, 1, '2026-11-20', '10:00:00', 'Atendida', 'Corte con capas.', '2026-11-18 09:00:00'),
  (2, 2, 2, 3, '2026-12-05', '11:00:00', 'Pendiente', NULL, '2026-12-01 14:10:00'),
  (3, 3, 1, 5, '2026-12-06', '15:00:00', 'Confirmada', 'Maquillaje para evento.', '2026-12-02 08:30:00');

INSERT INTO historial_tratamientos (id, cita_id, cliente_id, trabajador_id, servicio_id, fecha, precio_cobrado, observaciones) VALUES
  (1, 1, 1, 1, 1, '2026-11-20', 25.00, 'Se aplicó tratamiento hidratante.'),
  (2, NULL, 2, 2, 4, '2026-11-26', 35.00, 'Pedicure completo.');

INSERT INTO puntos_clientes (id, cliente_id, saldo, nivel, actualizado_en) VALUES
  (1, 1, 120, 'Oro', '2026-11-20 11:00:00'),
  (2, 2, 45, 'Bronce', '2026-11-26 12:00:00'),
  (3, 3, 60, 'Plata', '2026-11-25 11:30:00');

INSERT INTO recompensas (id, nombre, descripcion, puntos_requeridos, descuento, activo) VALUES
  (1, 'Corte gratis', 'Un corte de cabello sin costo.', 100, 100.00, 1),
  (2, '20% en tintes', 'Descuento en cualquier coloración.', 60, 20.00, 1),
  (3, 'Manicure gratis', 'Manicure clásico de cortesía.', 80, 100.00, 1),
  (4, 'Producto de cortesía', 'Muestra de producto capilar.', 40, 0.00, 1);

INSERT INTO movimientos_puntos (id, cliente_id, puntos, tipo, motivo, cita_id, fecha) VALUES
  (1, 1, 100, 'Ganado', 'Compras acumuladas', NULL, '2026-10-15 10:00:00'),
  (2, 1, 20, 'Ganado', 'Corte de cabello', 1, '2026-11-20 11:00:00'),
  (3, 2, 45, 'Ganado', 'Pedicure', NULL, '2026-11-26 12:00:00'),
  (4, 3, 60, 'Ganado', 'Registro de bienvenida', NULL, '2026-11-25 11:30:00');

INSERT INTO canjes (id, cliente_id, recompensa_id, puntos_usados, fecha, estado) VALUES
  (1, 1, 2, 60, '2026-11-25 16:00:00', 'Entregado');

INSERT INTO fotos_clientes (id, cliente_id, url, autorizado, fecha_autorizacion, subido_en) VALUES
  (1, 1, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80', 1, '2026-11-15', '2026-11-15 09:35:00'),
  (2, 3, 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=600&q=80', 0, NULL, '2026-11-25 11:10:00');

INSERT INTO productos (id, nombre, categoria, precio, stock, stock_minimo, proveedor, activo) VALUES
  (1, 'Shampoo nutritivo', 'Cabello', 45.00, 12, 5, 'Distribuidora Andina', 1),
  (2, 'Acondicionador reparador', 'Cabello', 42.00, 8, 5, 'Distribuidora Andina', 1),
  (3, 'Esmalte semipermanente', 'Uñas', 25.00, 20, 8, 'Beauty Supply', 1),
  (4, 'Mascarilla capilar', 'Cabello', 55.00, 6, 4, 'Distribuidora Andina', 1),
  (5, 'Aceite de argán', 'Cabello', 68.00, 3, 5, 'Beauty Supply', 1);

-- Nota: en producción las contraseñas deben guardarse con hash
-- (por ejemplo password_hash() de PHP o bcrypt), nunca en texto plano.
