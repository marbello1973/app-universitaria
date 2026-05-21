-- Migración para el sistema de asistencia
CREATE TABLE IF NOT EXISTS asistencia (
    id TEXT PRIMARY KEY NOT NULL,
    matricula_id TEXT NOT NULL,
    fecha TEXT NOT NULL DEFAULT (date('now', 'localtime')),
    estado TEXT NOT NULL CHECK (estado IN ('presente', 'ausente', 'tarde', 'excusa')) DEFAULT 'presente',
    observaciones TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (matricula_id) REFERENCES matriculas(id) ON DELETE CASCADE,
    -- Un estudiante no puede tener dos registros de asistencia para la misma matrícula en la misma fecha
    UNIQUE(matricula_id, fecha)
);

CREATE INDEX idx_asistencia_matricula ON asistencia(matricula_id);
CREATE INDEX idx_asistencia_fecha ON asistencia(fecha);

-- Trigger para updated_at
CREATE TRIGGER IF NOT EXISTS tr_asistencia_updated_at 
AFTER UPDATE ON asistencia
BEGIN
    UPDATE asistencia SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;
