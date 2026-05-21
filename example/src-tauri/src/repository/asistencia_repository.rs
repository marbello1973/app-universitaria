use crate::{error::DbError, modelos::entidades::{Asistencia, AsistenciaDetallada}};
use sqlx::{Sqlite, SqlitePool};
use uuid::Uuid;

pub async fn registrar_asistencia_repository(
    pool: &SqlitePool,
    asistencia: &Asistencia,
) -> Result<Asistencia, DbError> {
    let nuevo_id = Uuid::new_v4().to_string();
    
    // Usamos INSERT OR REPLACE para que si ya existe registro en esa fecha (UNIQUE matricula_id, fecha),
    // se actualice el estado en lugar de fallar.
    sqlx::query(
        r#"
        INSERT OR REPLACE INTO asistencia (
            id,
            matricula_id, 
            fecha, 
            estado, 
            observaciones
        ) VALUES (?, ?, ?, ?, ?)"#,
    )
    .bind(&nuevo_id)
    .bind(&asistencia.matricula_id)
    .bind(&asistencia.fecha)
    .bind(&asistencia.estado)
    .bind(&asistencia.observaciones)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let registro = sqlx::query_as::<_, Asistencia>(
        "SELECT * FROM asistencia WHERE matricula_id = ? AND fecha = ?"
    )
    .bind(&asistencia.matricula_id)
    .bind(&asistencia.fecha)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(registro)
}

pub async fn obtener_asistencia_clase_fecha_repository(
    pool: &SqlitePool,
    clase_id: &str,
    fecha: &str,
) -> Result<Vec<AsistenciaDetallada>, DbError> {
    let result = sqlx::query_as::<Sqlite, AsistenciaDetallada>(
        r#"
        SELECT 
            a.id,
            m.id as matricula_id,
            e.id as estudiante_id,
            e.nombre as estudiante_nombre,
            e.codigo as estudiante_codigo,
            cl.id as clase_id,
            ma.nombre as materia_nombre,
            cl.instructor as clase_instructor,
            COALESCE(a.fecha, ?) as fecha,
            COALESCE(a.estado, 'ausente') as estado,
            a.observaciones
        FROM matriculas m
        JOIN estudiantes e ON m.estudiante_id = e.id
        JOIN clases cl ON m.clase_id = cl.id
        JOIN materias ma ON cl.materia_id = ma.id
        LEFT JOIN asistencia a ON a.matricula_id = m.id AND a.fecha = ?
        WHERE cl.id = ?
        ORDER BY e.nombre ASC
        "#
    )
    .bind(fecha)
    .bind(fecha)
    .bind(clase_id)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_asistencia_estudiante_repository(
    pool: &SqlitePool,
    estudiante_id: &str,
) -> Result<Vec<AsistenciaDetallada>, DbError> {
    let result = sqlx::query_as::<Sqlite, AsistenciaDetallada>(
        r#"
        SELECT 
            a.id,
            m.id as matricula_id,
            e.id as estudiante_id,
            e.nombre as estudiante_nombre,
            e.codigo as estudiante_codigo,
            cl.id as clase_id,
            ma.nombre as materia_nombre,
            cl.instructor as clase_instructor,
            a.fecha,
            a.estado,
            a.observaciones
        FROM asistencia a
        JOIN matriculas m ON a.matricula_id = m.id
        JOIN estudiantes e ON m.estudiante_id = e.id
        JOIN clases cl ON a.matricula_id = m.id AND cl.id = m.clase_id
        JOIN materias ma ON cl.materia_id = ma.id
        WHERE e.id = ?
        ORDER BY a.fecha DESC
        "#
    )
    .bind(estudiante_id)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}
