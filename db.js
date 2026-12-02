/* ============================================================
   BELLA STUDIO - Núcleo de datos
   Define las 14 tablas del sistema y su almacenamiento local.
   Se usa tanto en index.html como en admin.html.
   ============================================================ */
window.BellaDB = (function () {
  const STORAGE_KEY = "bella_db_v1";

  /* ---------- Definición de tablas y campos ---------- */
  const TABLES = {
    clientes: {
      label: "Clientes",
      singular: "Cliente",
      icon: "👤",
      description: "Datos personales y celular de las clientas.",
      display: function (r) { return (r.nombre + " " + (r.apellido || "")).trim(); },
      fields: [
        { key: "nombre", label: "Nombre", type: "text", required: true },
        { key: "apellido", label: "Apellido", type: "text" },
        { key: "dni", label: "DNI", type: "text" },
        { key: "celular", label: "Celular", type: "tel", required: true, placeholder: "999999999" },
        { key: "correo", label: "Correo", type: "email" },
        { key: "fecha_nacimiento", label: "Fecha de nacimiento", type: "date" },
        { key: "direccion", label: "Dirección", type: "text" },
        { key: "creado_en", label: "Registrado", type: "datetime" }
      ]
    },
    usuarios: {
      label: "Usuarios",
      singular: "Usuario",
      icon: "🔐",
      description: "Acceso al sistema y rol asignado.",
      display: function (r) { return r.nombre_usuario; },
      fields: [
        { key: "nombre_usuario", label: "Usuario", type: "text", required: true },
        { key: "correo", label: "Correo", type: "email" },
        { key: "clave", label: "Contraseña", type: "password" },
        { key: "rol_id", label: "Rol", type: "ref", ref: "roles", required: true },
        { key: "activo", label: "Activo", type: "checkbox" },
        { key: "ultimo_acceso", label: "Último acceso", type: "datetime" }
      ]
    },
    roles: {
      label: "Roles",
      singular: "Rol",
      icon: "👑",
      description: "Administrador, recepcionista y estilista.",
      display: function (r) { return r.nombre; },
      fields: [
        { key: "nombre", label: "Nombre", type: "text", required: true },
        { key: "descripcion", label: "Descripción", type: "textarea" }
      ]
    },
    servicios: {
      label: "Servicios",
      singular: "Servicio",
      icon: "💅",
      description: "Nombre, precio y duración de cada servicio.",
      display: function (r) { return r.nombre; },
      fields: [
        { key: "nombre", label: "Nombre", type: "text", required: true },
        { key: "descripcion", label: "Descripción", type: "textarea" },
        { key: "precio", label: "Precio (S/)", type: "money", required: true },
        { key: "duracion_minutos", label: "Duración (min)", type: "number", required: true },
        { key: "activo", label: "Activo", type: "checkbox" }
      ]
    },
    trabajadores: {
      label: "Trabajadores",
      singular: "Trabajador",
      icon: "✂️",
      description: "Datos de las estilistas y especialistas.",
      display: function (r) { return (r.nombre + " " + (r.apellido || "")).trim(); },
      fields: [
        { key: "nombre", label: "Nombre", type: "text", required: true },
        { key: "apellido", label: "Apellido", type: "text" },
        { key: "celular", label: "Celular", type: "tel" },
        { key: "correo", label: "Correo", type: "email" },
        { key: "especialidad", label: "Especialidad", type: "text" },
        { key: "fecha_ingreso", label: "Fecha de ingreso", type: "date" },
        { key: "activo", label: "Activo", type: "checkbox" }
      ]
    },
    horarios: {
      label: "Horarios",
      singular: "Horario",
      icon: "🕘",
      description: "Turnos y disponibilidad de cada trabajador.",
      display: function (r) { return r.dia_semana + " " + r.hora_inicio + " - " + r.hora_fin; },
      fields: [
        { key: "trabajador_id", label: "Trabajador", type: "ref", ref: "trabajadores", required: true },
        { key: "dia_semana", label: "Día", type: "select", options: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], required: true },
        { key: "hora_inicio", label: "Hora inicio", type: "time", required: true },
        { key: "hora_fin", label: "Hora fin", type: "time", required: true },
        { key: "disponible", label: "Disponible", type: "checkbox" }
      ]
    },
    citas: {
      label: "Citas",
      singular: "Cita",
      icon: "📅",
      description: "Reservas y estado de cada cita.",
      display: function (r) { return "Cita #" + r.id; },
      fields: [
        { key: "cliente_id", label: "Cliente", type: "ref", ref: "clientes", required: true },
        { key: "trabajador_id", label: "Trabajador", type: "ref", ref: "trabajadores" },
        { key: "servicio_id", label: "Servicio", type: "ref", ref: "servicios", required: true },
        { key: "fecha", label: "Fecha", type: "date", required: true },
        { key: "hora", label: "Hora", type: "time", required: true },
        { key: "estado", label: "Estado", type: "select", options: ["Pendiente", "Confirmada", "Atendida", "Cancelada", "No asistió"], required: true },
        { key: "observaciones", label: "Observaciones", type: "textarea" },
        { key: "creado_en", label: "Creada", type: "datetime" }
      ]
    },
    historial_tratamientos: {
      label: "Historial de tratamientos",
      singular: "Tratamiento",
      icon: "📋",
      description: "Servicios realizados a cada clienta.",
      display: function (r) { return "Tratamiento #" + r.id; },
      fields: [
        { key: "cita_id", label: "Cita", type: "ref", ref: "citas" },
        { key: "cliente_id", label: "Cliente", type: "ref", ref: "clientes", required: true },
        { key: "trabajador_id", label: "Trabajador", type: "ref", ref: "trabajadores" },
        { key: "servicio_id", label: "Servicio", type: "ref", ref: "servicios", required: true },
        { key: "fecha", label: "Fecha", type: "date", required: true },
        { key: "precio_cobrado", label: "Precio cobrado (S/)", type: "money" },
        { key: "observaciones", label: "Observaciones", type: "textarea" }
      ]
    },
    puntos_clientes: {
      label: "Puntos de clientes",
      singular: "Puntos de cliente",
      icon: "⭐",
      description: "Saldo de puntos y nivel de cada clienta.",
      display: function (r) { return "Puntos #" + r.id; },
      fields: [
        { key: "cliente_id", label: "Cliente", type: "ref", ref: "clientes", required: true },
        { key: "saldo", label: "Saldo de puntos", type: "number", required: true },
        { key: "nivel", label: "Nivel", type: "select", options: ["Bronce", "Plata", "Oro"], required: true },
        { key: "actualizado_en", label: "Actualizado", type: "datetime" }
      ]
    },
    movimientos_puntos: {
      label: "Movimientos de puntos",
      singular: "Movimiento",
      icon: "🔄",
      description: "Puntos ganados y utilizados.",
      display: function (r) { return "Movimiento #" + r.id; },
      fields: [
        { key: "cliente_id", label: "Cliente", type: "ref", ref: "clientes", required: true },
        { key: "puntos", label: "Puntos", type: "number", required: true },
        { key: "tipo", label: "Tipo", type: "select", options: ["Ganado", "Usado"], required: true },
        { key: "motivo", label: "Motivo", type: "text" },
        { key: "cita_id", label: "Cita", type: "ref", ref: "citas" },
        { key: "fecha", label: "Fecha", type: "datetime" }
      ]
    },
    recompensas: {
      label: "Recompensas",
      singular: "Recompensa",
      icon: "🎁",
      description: "Premios y descuentos del club de puntos.",
      display: function (r) { return r.nombre; },
      fields: [
        { key: "nombre", label: "Nombre", type: "text", required: true },
        { key: "descripcion", label: "Descripción", type: "textarea" },
        { key: "puntos_requeridos", label: "Puntos requeridos", type: "number", required: true },
        { key: "descuento", label: "Descuento (%)", type: "number" },
        { key: "activo", label: "Activo", type: "checkbox" }
      ]
    },
    canjes: {
      label: "Canjes",
      singular: "Canje",
      icon: "🎟️",
      description: "Recompensas utilizadas por las clientas.",
      display: function (r) { return "Canje #" + r.id; },
      fields: [
        { key: "cliente_id", label: "Cliente", type: "ref", ref: "clientes", required: true },
        { key: "recompensa_id", label: "Recompensa", type: "ref", ref: "recompensas", required: true },
        { key: "puntos_usados", label: "Puntos usados", type: "number", required: true },
        { key: "fecha", label: "Fecha", type: "datetime" },
        { key: "estado", label: "Estado", type: "select", options: ["Pendiente", "Entregado", "Cancelado"], required: true }
      ]
    },
    fotos_clientes: {
      label: "Fotos de clientes",
      singular: "Foto",
      icon: "📷",
      description: "Fotografías autorizadas para el probador virtual.",
      display: function (r) { return "Foto #" + r.id; },
      fields: [
        { key: "cliente_id", label: "Cliente", type: "ref", ref: "clientes", required: true },
        { key: "url", label: "URL de la foto", type: "text", required: true },
        { key: "autorizado", label: "Autorizada", type: "checkbox" },
        { key: "fecha_autorizacion", label: "Fecha de autorización", type: "date" },
        { key: "subido_en", label: "Subida", type: "datetime" }
      ]
    },
    productos: {
      label: "Productos",
      singular: "Producto",
      icon: "🧴",
      description: "Inventario del salón.",
      display: function (r) { return r.nombre; },
      fields: [
        { key: "nombre", label: "Nombre", type: "text", required: true },
        { key: "categoria", label: "Categoría", type: "text" },
        { key: "precio", label: "Precio (S/)", type: "money" },
        { key: "stock", label: "Stock", type: "number" },
        { key: "stock_minimo", label: "Stock mínimo", type: "number" },
        { key: "proveedor", label: "Proveedor", type: "text" },
        { key: "activo", label: "Activo", type: "checkbox" }
      ]
    }
  };

  /* ---------- Datos iniciales de demostración ---------- */
  const SEED = {
    roles: [
      { id: 1, nombre: "Administrador", descripcion: "Acceso total al sistema." },
      { id: 2, nombre: "Recepcionista", descripcion: "Gestiona citas, clientes y pagos." },
      { id: 3, nombre: "Estilista", descripcion: "Consulta su agenda y registra tratamientos." }
    ],
    usuarios: [
      { id: 1, nombre_usuario: "admin", correo: "admin@bellastudio.pe", clave: "admin123", rol_id: 1, activo: true, ultimo_acceso: "2026-12-01T09:15" },
      { id: 2, nombre_usuario: "recepcion", correo: "recepcion@bellastudio.pe", clave: "recepcion123", rol_id: 2, activo: true, ultimo_acceso: "2026-12-01T10:40" },
      { id: 3, nombre_usuario: "estilista", correo: "carla@bellastudio.pe", clave: "estilo123", rol_id: 3, activo: true, ultimo_acceso: "2026-11-30T16:20" }
    ],
    clientes: [
      { id: 1, nombre: "María", apellido: "Torres", dni: "45678912", celular: "987654321", correo: "maria@correo.com", fecha_nacimiento: "1995-04-12", direccion: "Jr. Dos de Mayo 245, Huánuco", creado_en: "2026-11-15T09:30" },
      { id: 2, nombre: "Lucía", apellido: "Ramírez", dni: "41234567", celular: "912345678", correo: "lucia@correo.com", fecha_nacimiento: "1990-08-23", direccion: "Av. Universitaria 120, Huánuco", creado_en: "2026-11-20T14:10" },
      { id: 3, nombre: "Ana", apellido: "Flores", dni: "40123456", celular: "998877665", correo: "ana@correo.com", fecha_nacimiento: "2000-01-15", direccion: "Calle Tarapacá 88, Huánuco", creado_en: "2026-11-25T11:05" }
    ],
    servicios: [
      { id: 1, nombre: "Corte de cabello", descripcion: "Cortes modernos y personalizados.", precio: 25, duracion_minutos: 45, activo: true },
      { id: 2, nombre: "Tinte y coloración", descripcion: "Renueva tu imagen con nuevos colores.", precio: 80, duracion_minutos: 120, activo: true },
      { id: 3, nombre: "Manicure", descripcion: "Cuidado y diseños para tus uñas.", precio: 30, duracion_minutos: 45, activo: true },
      { id: 4, nombre: "Pedicure", descripcion: "Cuidado completo de tus pies.", precio: 35, duracion_minutos: 50, activo: true },
      { id: 5, nombre: "Maquillaje", descripcion: "Maquillaje para ocasiones especiales.", precio: 60, duracion_minutos: 60, activo: true },
      { id: 6, nombre: "Mechas balayage", descripcion: "Iluminación natural y degradada.", precio: 120, duracion_minutos: 150, activo: true }
    ],
    trabajadores: [
      { id: 1, nombre: "Carla", apellido: "Mendoza", celular: "987111222", correo: "carla@bellastudio.pe", especialidad: "Coloración y cortes", fecha_ingreso: "2022-03-01", activo: true },
      { id: 2, nombre: "Rosa", apellido: "Paredes", celular: "987333444", correo: "rosa@bellastudio.pe", especialidad: "Manicure y pedicure", fecha_ingreso: "2023-06-15", activo: true },
      { id: 3, nombre: "Diego", apellido: "Salazar", celular: "987555666", correo: "diego@bellastudio.pe", especialidad: "Barbería y cortes", fecha_ingreso: "2024-01-10", activo: true }
    ],
    horarios: [
      { id: 1, trabajador_id: 1, dia_semana: "Lunes", hora_inicio: "09:00", hora_fin: "17:00", disponible: true },
      { id: 2, trabajador_id: 1, dia_semana: "Martes", hora_inicio: "09:00", hora_fin: "17:00", disponible: true },
      { id: 3, trabajador_id: 1, dia_semana: "Miércoles", hora_inicio: "09:00", hora_fin: "17:00", disponible: true },
      { id: 4, trabajador_id: 2, dia_semana: "Jueves", hora_inicio: "10:00", hora_fin: "18:00", disponible: true },
      { id: 5, trabajador_id: 2, dia_semana: "Viernes", hora_inicio: "10:00", hora_fin: "18:00", disponible: true },
      { id: 6, trabajador_id: 3, dia_semana: "Sábado", hora_inicio: "09:00", hora_fin: "14:00", disponible: true }
    ],
    citas: [
      { id: 1, cliente_id: 1, trabajador_id: 1, servicio_id: 1, fecha: "2026-11-20", hora: "10:00", estado: "Atendida", observaciones: "Corte con capas.", creado_en: "2026-11-18T09:00" },
      { id: 2, cliente_id: 2, trabajador_id: 2, servicio_id: 3, fecha: "2026-12-05", hora: "11:00", estado: "Pendiente", observaciones: "", creado_en: "2026-12-01T14:10" },
      { id: 3, cliente_id: 3, trabajador_id: 1, servicio_id: 5, fecha: "2026-12-06", hora: "15:00", estado: "Confirmada", observaciones: "Maquillaje para evento.", creado_en: "2026-12-02T08:30" }
    ],
    historial_tratamientos: [
      { id: 1, cita_id: 1, cliente_id: 1, trabajador_id: 1, servicio_id: 1, fecha: "2026-11-20", precio_cobrado: 25, observaciones: "Se aplicó tratamiento hidratante." },
      { id: 2, cita_id: null, cliente_id: 2, trabajador_id: 2, servicio_id: 4, fecha: "2026-11-26", precio_cobrado: 35, observaciones: "Pedicure completo." }
    ],
    puntos_clientes: [
      { id: 1, cliente_id: 1, saldo: 120, nivel: "Oro", actualizado_en: "2026-11-20T11:00" },
      { id: 2, cliente_id: 2, saldo: 45, nivel: "Bronce", actualizado_en: "2026-11-26T12:00" },
      { id: 3, cliente_id: 3, saldo: 60, nivel: "Plata", actualizado_en: "2026-11-25T11:30" }
    ],
    movimientos_puntos: [
      { id: 1, cliente_id: 1, puntos: 100, tipo: "Ganado", motivo: "Compras acumuladas", cita_id: null, fecha: "2026-10-15T10:00" },
      { id: 2, cliente_id: 1, puntos: 20, tipo: "Ganado", motivo: "Corte de cabello", cita_id: 1, fecha: "2026-11-20T11:00" },
      { id: 3, cliente_id: 2, puntos: 45, tipo: "Ganado", motivo: "Pedicure", cita_id: null, fecha: "2026-11-26T12:00" },
      { id: 4, cliente_id: 3, puntos: 60, tipo: "Ganado", motivo: "Registro de bienvenida", cita_id: null, fecha: "2026-11-25T11:30" }
    ],
    recompensas: [
      { id: 1, nombre: "Corte gratis", descripcion: "Un corte de cabello sin costo.", puntos_requeridos: 100, descuento: 100, activo: true },
      { id: 2, nombre: "20% en tintes", descripcion: "Descuento en cualquier coloración.", puntos_requeridos: 60, descuento: 20, activo: true },
      { id: 3, nombre: "Manicure gratis", descripcion: "Manicure clásico de cortesía.", puntos_requeridos: 80, descuento: 100, activo: true },
      { id: 4, nombre: "Producto de cortesía", descripcion: "Muestra de producto capilar.", puntos_requeridos: 40, descuento: 0, activo: true }
    ],
    canjes: [
      { id: 1, cliente_id: 1, recompensa_id: 2, puntos_usados: 60, fecha: "2026-11-25T16:00", estado: "Entregado" }
    ],
    fotos_clientes: [
      { id: 1, cliente_id: 1, url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80", autorizado: true, fecha_autorizacion: "2026-11-15", subido_en: "2026-11-15T09:35" },
      { id: 2, cliente_id: 3, url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=600&q=80", autorizado: false, fecha_autorizacion: null, subido_en: "2026-11-25T11:10" }
    ],
    productos: [
      { id: 1, nombre: "Shampoo nutritivo", categoria: "Cabello", precio: 45, stock: 12, stock_minimo: 5, proveedor: "Distribuidora Andina", activo: true },
      { id: 2, nombre: "Acondicionador reparador", categoria: "Cabello", precio: 42, stock: 8, stock_minimo: 5, proveedor: "Distribuidora Andina", activo: true },
      { id: 3, nombre: "Esmalte semipermanente", categoria: "Uñas", precio: 25, stock: 20, stock_minimo: 8, proveedor: "Beauty Supply", activo: true },
      { id: 4, nombre: "Mascarilla capilar", categoria: "Cabello", precio: 55, stock: 6, stock_minimo: 4, proveedor: "Distribuidora Andina", activo: true },
      { id: 5, nombre: "Aceite de argán", categoria: "Cabello", precio: 68, stock: 3, stock_minimo: 5, proveedor: "Beauty Supply", activo: true }
    ]
  };

  /* ---------- Estado y utilidades ---------- */
  let db = null;

  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  function normalize() {
    if (!db || typeof db !== "object" || !db.tables) {
      db = { version: 1, tables: clone(SEED) };
    }
    Object.keys(SEED).forEach(function (name) {
      if (!Array.isArray(db.tables[name])) db.tables[name] = clone(SEED[name]);
    });
    return db;
  }

  function load() {
    if (db) return db;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) db = JSON.parse(raw);
    } catch (e) {
      db = null;
    }
    normalize();
    if (!localStorage.getItem(STORAGE_KEY)) persist();
    return db;
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn("No se pudo guardar en el navegador:", e);
    }
  }

  function all(table) {
    return load().tables[table] || [];
  }

  function find(table, id) {
    return all(table).find(function (row) { return String(row.id) === String(id); }) || null;
  }

  function nextId(table) {
    return all(table).reduce(function (max, row) {
      return Math.max(max, Number(row.id) || 0);
    }, 0) + 1;
  }

  function insert(table, row) {
    const rows = all(table);
    const record = Object.assign({}, row);
    if (record.id === undefined || record.id === null || record.id === "") {
      record.id = nextId(table);
    } else {
      record.id = Number(record.id);
    }
    rows.push(record);
    persist();
    return record;
  }

  function update(table, id, patch) {
    const rows = all(table);
    const index = rows.findIndex(function (row) { return String(row.id) === String(id); });
    if (index < 0) return null;
    rows[index] = Object.assign({}, rows[index], patch, { id: rows[index].id });
    persist();
    return rows[index];
  }

  function remove(table, id) {
    const rows = all(table);
    const index = rows.findIndex(function (row) { return String(row.id) === String(id); });
    if (index < 0) return false;
    rows.splice(index, 1);
    persist();
    return true;
  }

  function label(table, row) {
    if (!row) return "—";
    try {
      const text = TABLES[table].display(row);
      return text || ("#" + row.id);
    } catch (e) {
      return "#" + row.id;
    }
  }

  function reset() {
    db = { version: 1, tables: clone(SEED) };
    persist();
  }

  function exportJSON() {
    return JSON.stringify(load(), null, 2);
  }

  function importJSON(text) {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || !parsed.tables) {
      throw new Error("El archivo no tiene el formato esperado.");
    }
    db = parsed;
    normalize();
    persist();
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    TABLES: TABLES,
    SEED: SEED,
    load: load,
    all: all,
    find: find,
    nextId: nextId,
    insert: insert,
    update: update,
    remove: remove,
    label: label,
    reset: reset,
    exportJSON: exportJSON,
    importJSON: importJSON
  };
})();
