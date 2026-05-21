use crate::error::DbError;
use crate::modelos::entidades::Horarios;
use crate::service::horario_service::{
    crear_horario_service, eliminar_horario_service, obtener_horario_service,
    actualizar_horario_service,
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn crear_horario_handler_command(
    pool: State<'_, SqlitePool>,
    horario: Horarios,
) -> Result<Horarios, DbError> {
    let result = crear_horario_service(&pool, horario)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn obtener_horario_handler_command(
    pool: State<'_, SqlitePool>,
    clase_id: Option<String>,
) -> Result<Vec<Horarios>, DbError> {
    let result = obtener_horario_service(&pool, clase_id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn eliminar_horario_handler_command(
    pool: State<'_, SqlitePool>,
    id: String,
) -> Result<String, DbError> {
    let result = eliminar_horario_service(&pool, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn actualizar_horario_handler_command(
    pool: State<'_, SqlitePool>,
    horario: Horarios,
    id: String,
) -> Result<Horarios, DbError> {
    let result = actualizar_horario_service(&pool, horario, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
