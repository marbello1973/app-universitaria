-- Add migration script here
PRAGMA foreign_keys = ON;

-- =========================
-- Tabla: periodos (COMPLETA)
-- =========================
CREATE TABLE IF NOT EXISTS periodos (
    id TEXT PRIMARY KEY NOT NULL,
    nombre TEXT NOT NULL,
    estado INTEGER NOT NULL CHECK (estado IN (0,1)),
    fecha_inicio TEXT NOT NULL,
    fecha_fin TEXT NOT NULL,
    fecha_creacion TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    usuario_creador TEXT DEFAULT 'sistema',
    fecha_cierre TEXT,
    motivo_cierre TEXT,
    fecha_actualizacion TEXT,
    usuario_actualizacion TEXT,
    observaciones TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- =========================
-- Tabla: estudiantes
-- =========================
CREATE TABLE IF NOT EXISTS estudiantes (
    id TEXT PRIMARY KEY NOT NULL,
    codigo TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    email TEXT UNIQUE,
    telefono TEXT,
    direccion TEXT,
    fecha_nacimiento TEXT,
    estado INTEGER NOT NULL DEFAULT 1 CHECK (estado IN (0,1)),
    fecha_registro TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- =========================
-- Tabla: materias (COMPLETA)
-- =========================
CREATE TABLE IF NOT EXISTS materias (
    id TEXT PRIMARY KEY NOT NULL,
    nombre TEXT NOT NULL,
    creditos INTEGER NOT NULL,
    especialidad TEXT NOT NULL,
    codigo TEXT UNIQUE NOT NULL,
    semestre INTEGER,
    horas_teoricas INTEGER DEFAULT 0,
    horas_practicas INTEGER DEFAULT 0,
    estado INTEGER NOT NULL DEFAULT 1 CHECK (estado IN (0,1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- =========================
-- Tabla: clases (COMPLETA)
-- =========================
CREATE TABLE IF NOT EXISTS clases (
    id TEXT PRIMARY KEY NOT NULL,
    materia_id TEXT NOT NULL,
    periodo_id TEXT NOT NULL,
    instructor TEXT NOT NULL,
    grupo TEXT NOT NULL,
    cupo_maximo INTEGER DEFAULT 30,
    cupo_actual INTEGER DEFAULT 0,
    aula TEXT,
    estado INTEGER NOT NULL DEFAULT 1 CHECK (estado IN (0,1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE,
    FOREIGN KEY (periodo_id) REFERENCES periodos(id) ON DELETE CASCADE
);

-- =========================
-- Tabla: horarios (COMPLETA)
-- =========================
CREATE TABLE IF NOT EXISTS horarios (
    id TEXT PRIMARY KEY NOT NULL,
    clase_id TEXT NOT NULL,
    dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 1 AND 7),
    hora_inicio TEXT NOT NULL,
    hora_final TEXT NOT NULL,
    salon TEXT NOT NULL,
    tipo_clase TEXT CHECK (tipo_clase IN ('teorica', 'practica', 'laboratorio')) DEFAULT 'teorica',
    frecuencia TEXT CHECK (frecuencia IN ('semanal', 'quincenal')) DEFAULT 'semanal',
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE
);

-- =========================
-- Tabla: matriculas
-- =========================
CREATE TABLE IF NOT EXISTS matriculas (
    id TEXT PRIMARY KEY NOT NULL,
    estudiante_id TEXT NOT NULL,
    clase_id TEXT NOT NULL,
    fecha_matricula TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    estado INTEGER NOT NULL DEFAULT 1 CHECK (estado IN (0,1)),
    tipo_matricula TEXT CHECK (tipo_matricula IN ('regular', 'repite', 'homologacion')) DEFAULT 'regular',
    observaciones TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id) ON DELETE CASCADE,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE,
    UNIQUE(estudiante_id, clase_id)
);

-- =========================
-- Tabla: notas (COMPLETA)
-- =========================
CREATE TABLE IF NOT EXISTS notas (
    id TEXT PRIMARY KEY NOT NULL,
    matricula_id TEXT NOT NULL,
    clase_id TEXT NOT NULL,
    tipo_actividad TEXT NOT NULL,
    valor_nota REAL NOT NULL,
    porcentaje REAL NOT NULL CHECK (porcentaje >= 0 AND porcentaje <= 100),
    fecha_registro TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    observaciones TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (matricula_id) REFERENCES matriculas(id) ON DELETE CASCADE,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE
);

-- =========================
-- Tabla: usuarios (para auditoría)
-- =========================
CREATE TABLE IF NOT EXISTS usuarios (
    id TEXT PRIMARY KEY NOT NULL,
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('admin', 'profesor', 'coordinador', 'secretaria')),
    estado INTEGER NOT NULL DEFAULT 1 CHECK (estado IN (0,1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- =========================
-- Índices para mejorar performance
-- =========================
CREATE INDEX idx_periodos_estado ON periodos(estado);
CREATE INDEX idx_periodos_fechas ON periodos(fecha_inicio, fecha_fin);

CREATE INDEX idx_materias_especialidad ON materias(especialidad);
CREATE INDEX idx_materias_estado ON materias(estado);

CREATE INDEX idx_clases_periodo ON clases(periodo_id);
CREATE INDEX idx_clases_materia ON clases(materia_id);
CREATE INDEX idx_clases_instructor ON clases(instructor);
CREATE INDEX idx_clases_estado ON clases(estado);

CREATE INDEX idx_horarios_clase ON horarios(clase_id);
CREATE INDEX idx_horarios_dia ON horarios(dia_semana);

CREATE INDEX idx_matriculas_estudiante ON matriculas(estudiante_id);
CREATE INDEX idx_matriculas_clase ON matriculas(clase_id);
CREATE INDEX idx_matriculas_estado ON matriculas(estado);

CREATE INDEX idx_notas_matricula ON notas(matricula_id);
CREATE INDEX idx_notas_clase ON notas(clase_id);

-- =========================
-- Triggers para updated_at
-- =========================
CREATE TRIGGER IF NOT EXISTS tr_periodos_updated_at 
AFTER UPDATE ON periodos
BEGIN
    UPDATE periodos SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS tr_clases_updated_at 
AFTER UPDATE ON clases
BEGIN
    UPDATE clases SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS tr_estudiantes_updated_at 
AFTER UPDATE ON estudiantes
BEGIN
    UPDATE estudiantes SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS tr_materias_updated_at 
AFTER UPDATE ON materias
BEGIN
    UPDATE materias SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS tr_horarios_updated_at 
AFTER UPDATE ON horarios
BEGIN
    UPDATE horarios SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS tr_matriculas_updated_at 
AFTER UPDATE ON matriculas
BEGIN
    UPDATE matriculas SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS tr_notas_updated_at 
AFTER UPDATE ON notas
BEGIN
    UPDATE notas SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS tr_usuarios_updated_at 
AFTER UPDATE ON usuarios
BEGIN
    UPDATE usuarios SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;

-- =========================
-- Trigger para actualizar cupo_actual en clases
-- =========================
CREATE TRIGGER IF NOT EXISTS tr_matriculas_insert 
AFTER INSERT ON matriculas
BEGIN
    UPDATE clases 
    SET cupo_actual = cupo_actual + 1,
        updated_at = datetime('now', 'localtime')
    WHERE id = NEW.clase_id;
END;

CREATE TRIGGER IF NOT EXISTS tr_matriculas_delete 
AFTER DELETE ON matriculas
BEGIN
    UPDATE clases 
    SET cupo_actual = cupo_actual - 1,
        updated_at = datetime('now', 'localtime')
    WHERE id = OLD.clase_id;
END;

-- =========================
-- Trigger para cierre automático de periodos
-- =========================
CREATE TRIGGER IF NOT EXISTS tr_periodos_cierre_automatico
AFTER UPDATE OF estado ON periodos
WHEN NEW.estado = 0 AND OLD.estado = 1
BEGIN
    UPDATE periodos 
    SET 
        fecha_cierre = datetime('now', 'localtime'),
        motivo_cierre = 'cierre_automatico',
        usuario_actualizacion = 'sistema',
        updated_at = datetime('now', 'localtime')
    WHERE id = NEW.id;
END;

-- =========================
-- Vistas útiles
-- =========================
CREATE VIEW IF NOT EXISTS v_clases_disponibles AS
SELECT 
    c.*,
    m.nombre as materia_nombre,
    m.creditos,
    p.nombre as periodo_nombre,
    (c.cupo_maximo - c.cupo_actual) as cupos_disponibles
FROM clases c
JOIN materias m ON c.materia_id = m.id
JOIN periodos p ON c.periodo_id = p.id
WHERE c.estado = 1 AND p.estado = 1;

CREATE VIEW IF NOT EXISTS v_notas_estudiante AS
SELECT 
    e.id as estudiante_id,
    e.nombre as estudiante_nombre,
    e.codigo as estudiante_codigo,
    m.codigo as materia_codigo,
    m.nombre as materia_nombre,
    c.grupo,
    n.tipo_actividad,
    n.valor_nota,
    n.porcentaje,
    (n.valor_nota * n.porcentaje / 100) as nota_ponderada,
    p.id as periodo_id
FROM notas n
JOIN matriculas mt ON n.matricula_id = mt.id
JOIN estudiantes e ON mt.estudiante_id = e.id
JOIN clases c ON n.clase_id = c.id
JOIN materias m ON c.materia_id = m.id
JOIN periodos p ON c.periodo_id = p.id;

-- =========================
-- Datos de ejemplo iniciales
-- =========================
INSERT OR IGNORE INTO usuarios (id, nombre, email, rol) VALUES 
    ('usr001', 'Administrador', 'admin@sistema.com', 'admin'),
    ('usr002', 'Coordinador Académico', 'coordinador@sistema.com', 'coordinador');

INSERT OR IGNORE INTO estudiantes (id, codigo, nombre, email) VALUES 
    ('est001', '2024001', 'Juan Pérez', 'juan.perez@email.com'),
    ('est002', '2024002', 'María García', 'maria.garcia@email.com'),
    ('est003', '2024003', 'Carlos López', 'carlos.lopez@email.com');

INSERT OR IGNORE INTO periodos (id, nombre, fecha_inicio, fecha_fin, usuario_creador) VALUES 
    ('per001', '2025-I', '2025-01-15', '2025-05-30', 'admin'),
    ('per002', '2025-II', '2025-07-15', '2025-11-30', 'admin'),
    ('per003', '2026-I', '2026-01-15', '2026-05-30', 'admin');

INSERT OR IGNORE INTO materias (id, nombre, creditos, especialidad, codigo) VALUES 
    ('mat001', 'Matemáticas Básicas', 4, 'Ciencias Básicas', 'MAT101'),
    ('mat002', 'Física General', 4, 'Ciencias Básicas', 'FIS101'),
    ('mat003', 'Programación I', 3, 'Ingeniería', 'PRO101');
