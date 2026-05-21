use crate::error::DbError;
use crate::modelos::entidades::{Asistencia, AsistenciaDetallada};
use crate::repository::asistencia_repository::{
    registrar_asistencia_repository,
    obtener_asistencia_clase_fecha_repository,
    obtener_asistencia_estudiante_repository,
};
use sqlx::SqlitePool;

pub async fn registrar_asistencia_service(
    pool: &SqlitePool,
    asistencia: Asistencia,
) -> Result<Asistencia, DbError> {
    if asistencia.matricula_id.trim().is_empty() {
        return Err(DbError::Validation("La matrícula es obligatoria".into()));
    }
    
    // Si no viene fecha, usamos la de hoy
    let mut asistencia_final = asistencia;
    if asistencia_final.fecha.trim().is_empty() {
        asistencia_final.fecha = chrono::Local::now().format("%Y-%m-%d").to_string();
    }

    let result = registrar_asistencia_repository(pool, &asistencia_final).await?;
    Ok(result)
}

pub async fn obtener_asistencia_clase_fecha_service(
    pool: &SqlitePool,
    clase_id: &str,
    fecha: Option<String>,
) -> Result<Vec<AsistenciaDetallada>, DbError> {
    let fecha_final = fecha.unwrap_or_else(|| chrono::Local::now().format("%Y-%m-%d").to_string());
    
    let result = obtener_asistencia_clase_fecha_repository(pool, clase_id, &fecha_final).await?;
    Ok(result)
}

pub async fn obtener_asistencia_estudiante_service(
    pool: &SqlitePool,
    estudiante_id: &str,
) -> Result<Vec<AsistenciaDetallada>, DbError> {
    let result = obtener_asistencia_estudiante_repository(pool, estudiante_id).await?;
    Ok(result)
}
