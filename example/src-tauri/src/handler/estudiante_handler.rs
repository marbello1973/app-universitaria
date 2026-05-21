use crate::error::DbError;
use crate::modelos::entidades::Estudiantes;
use crate::service::estudiante_service::{
    actualizar_estudiante_service, crear_estudiante_service,
    eliminar_estudiante_service, obtener_estudiante_service,
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn crear_estudiante_handler_command(
    pool: State<'_, SqlitePool>,
    estudiante: Estudiantes,
) -> Result<Estudiantes, DbError> {
    let result = crear_estudiante_service(&pool, estudiante)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn obtener_estudiante_handler_command(
    pool: State<'_, SqlitePool>,
    item: Option<String>,
) -> Result<Vec<Estudiantes>, DbError> {
    let result = obtener_estudiante_service(&pool, item)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn actualizar_estudiante_handler_command(
    pool: State<'_, SqlitePool>,
    estudiante: Estudiantes,
    id: String,
) -> Result<Estudiantes, DbError> {
    let result = actualizar_estudiante_service(&pool, estudiante, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn eliminar_estudiante_handler_command(
    pool: State<'_, SqlitePool>,
    id: String,
) -> Result<String, DbError> {
    let result = eliminar_estudiante_service(&pool, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
