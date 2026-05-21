use crate::{error::DbError, modelos::entidades::{ClaseDisponible, NotaEstudiante, PeriodoActivo}};
use sqlx::{Sqlite, SqlitePool};

pub async fn obtener_clases_disponibles_repository(
    pool: &SqlitePool,
) -> Result<Vec<ClaseDisponible>, DbError> {
    let result = sqlx::query_as::<Sqlite, ClaseDisponible>(
        r#"
        SELECT 
            c.id,
            c.materia_id,
            c.periodo_id,
            c.instructor,
            c.grupo,
            c.cupo_maximo,
            c.cupo_actual,
            c.aula,
            c.estado,
            c.created_at,
            c.updated_at,
            m.nombre as materia_nombre,
            m.codigo as materia_codigo,
            m.creditos,
            p.nombre as periodo_nombre,
            (c.cupo_maximo - c.cupo_actual) as cupos_disponibles
        FROM clases c
        JOIN materias m ON c.materia_id = m.id
        JOIN periodos p ON c.periodo_id = p.id
        WHERE c.estado = 1 AND p.estado = 1
        ORDER BY p.nombre, m.nombre
        "#
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_notas_estudiante_repository(
    pool: &SqlitePool,
    estudiante_id: Option<String>,
) -> Result<Vec<NotaEstudiante>, DbError> {
    let sql = r#"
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
        JOIN periodos p ON c.periodo_id = p.id
        WHERE (? IS NULL OR e.id = ?)
        ORDER BY p.nombre, m.nombre, n.tipo_actividad
    "#;

    let result = sqlx::query_as::<Sqlite, NotaEstudiante>(sql)
        .bind(&estudiante_id)
        .bind(&estudiante_id)
        .fetch_all(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_periodo_activo_repository(
    pool: &SqlitePool,
) -> Result<Option<PeriodoActivo>, DbError> {
    let result = sqlx::query_as::<Sqlite, PeriodoActivo>(
        r#"
        SELECT 
            p.*,
            CASE 
                WHEN p.estado = 0 THEN 0
                WHEN date('now') < p.fecha_inicio THEN 0
                WHEN date('now') > p.fecha_fin THEN 0
                ELSE 1
            END as estado_real,
            CASE 
                WHEN p.estado = 0 THEN 'Cerrado'
                WHEN date('now') < p.fecha_inicio THEN 'Pendiente'
                WHEN date('now') > p.fecha_fin THEN 'Finalizado'
                ELSE 'Activo'
            END as estado_texto,
            CASE 
                WHEN date('now') BETWEEN p.fecha_inicio AND p.fecha_fin 
                THEN CAST(julianday(p.fecha_fin) - julianday('now') AS REAL)
                ELSE 0
            END as dias_restantes
        FROM periodos p
        WHERE p.estado = 1 AND date('now') BETWEEN p.fecha_inicio AND p.fecha_fin
        ORDER BY p.fecha_inicio DESC
        LIMIT 1
        "#
    )
    .fetch_optional(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}
