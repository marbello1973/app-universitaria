use crate::error::DbError;
use crate::modelos::entidades::{ClaseDisponible, NotaEstudiante, PeriodoActivo};
use crate::repository::vista_repository::{
    obtener_clases_disponibles_repository, obtener_notas_estudiante_repository,
    obtener_periodo_activo_repository,
};
use sqlx::SqlitePool;

pub async fn obtener_clases_disponibles_service(
    pool: &SqlitePool,
) -> Result<Vec<ClaseDisponible>, DbError> {
    let result = obtener_clases_disponibles_repository(pool).await?;
    Ok(result)
}

pub async fn obtener_notas_estudiante_service(
    pool: &SqlitePool,
    estudiante_id: Option<String>,
) -> Result<Vec<NotaEstudiante>, DbError> {
    let result = obtener_notas_estudiante_repository(pool, estudiante_id).await?;
    Ok(result)
}

pub async fn obtener_periodo_activo_service(
    pool: &SqlitePool,
) -> Result<Option<PeriodoActivo>, DbError> {
    let result = obtener_periodo_activo_repository(pool).await?;
    Ok(result)
}
