use crate::error::DbError;
use crate::modelos::entidades::{ClaseDisponible, NotaEstudiante, PeriodoActivo};
use crate::service::vista_service::{
    obtener_clases_disponibles_service,
    obtener_notas_estudiante_service,
    obtener_periodo_activo_service,
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn obtener_clases_disponibles_handler_command(
    pool: State<'_, SqlitePool>,
) -> Result<Vec<ClaseDisponible>, DbError> {
    let result = obtener_clases_disponibles_service(&pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn obtener_notas_estudiante_handler_command(
    pool: State<'_, SqlitePool>,
    estudiante_id: Option<String>,
) -> Result<Vec<NotaEstudiante>, DbError> {
    let result = obtener_notas_estudiante_service(&pool, estudiante_id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn obtener_periodo_activo_handler_command(
    pool: State<'_, SqlitePool>,
) -> Result<Option<PeriodoActivo>, DbError> {
    let result = obtener_periodo_activo_service(&pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
