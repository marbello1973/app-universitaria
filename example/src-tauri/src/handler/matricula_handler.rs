use crate::error::DbError;
use crate::modelos::entidades::{Matriculas, MatriculaDetallada};
use crate::service::matricula_service::{
    crear_matricula_service, eliminar_matricula_service, obtener_matricula_service,
    actualizar_matricula_service, obtener_matriculas_detalladas_service,
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn obtener_matriculas_detalladas_handler_command(
    pool: State<'_, SqlitePool>,
) -> Result<Vec<MatriculaDetallada>, DbError> {
    let result = obtener_matriculas_detalladas_service(&pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn crear_matricula_handler_command(
    pool: State<'_, SqlitePool>,
    matricula: Matriculas,
) -> Result<Matriculas, DbError> {
    let result = crear_matricula_service(&pool, matricula)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn obtener_matricula_handler_command(
    pool: State<'_, SqlitePool>,
    estudiante_id: Option<String>,
    clase_id: Option<String>,
) -> Result<Vec<Matriculas>, DbError> {
    let result = obtener_matricula_service(&pool, estudiante_id, clase_id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn eliminar_matricula_handler_command(
    pool: State<'_, SqlitePool>,
    id: String,
) -> Result<String, DbError> {
    let result = eliminar_matricula_service(&pool, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn actualizar_matricula_handler_command(
    pool: State<'_, SqlitePool>,
    matricula: Matriculas,
    id: String,
) -> Result<Matriculas, DbError> {
    let result = actualizar_matricula_service(&pool, matricula, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
