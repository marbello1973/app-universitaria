CREATE VIEW IF NOT EXISTS v_matriculas_detalladas AS
SELECT 
    m.id,
    m.estudiante_id,
    e.nombre as estudiante_nombre,
    e.codigo as estudiante_codigo,
    m.clase_id,
    c.grupo,
    c.instructor,
    ma.nombre as materia_nombre,
    ma.codigo as materia_codigo,
    p.nombre as periodo_nombre,
    m.fecha_matricula,
    m.estado,
    m.tipo_matricula,
    m.observaciones,
    m.created_at,
    m.updated_at
FROM matriculas m
JOIN estudiantes e ON m.estudiante_id = e.id
JOIN clases c ON m.clase_id = c.id
JOIN materias ma ON c.materia_id = ma.id
JOIN periodos p ON c.periodo_id = p.id;
