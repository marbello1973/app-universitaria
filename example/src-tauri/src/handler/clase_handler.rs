use crate::error::DbError;
use crate::modelos::entidades::Clases;
use crate::service::clase_service::{
    actualizar_clase_service, crear_clase_service, eliminar_clase_service,
    obtener_clase_service, obtener_clases_por_periodo_service,
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn crear_clase_handler_command(
    pool: State<'_, SqlitePool>,
    clase: Clases,
) -> Result<Clases, DbError> {
    let result = crear_clase_service(&pool, clase)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn obtener_clase_handler_command(
    pool: State<'_, SqlitePool>,
    item: Option<String>,
) -> Result<Vec<Clases>, DbError> {
    let result = obtener_clase_service(&pool, item)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn obtener_clases_por_periodo_handler_command(
    pool: State<'_, SqlitePool>,
    periodo_id: String,
) -> Result<Vec<Clases>, DbError> {
    let result = obtener_clases_por_periodo_service(&pool, &periodo_id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn actualizar_clase_handler_command(
    pool: State<'_, SqlitePool>,
    clase: Clases,
    id: String,
) -> Result<Clases, DbError> {
    let result = actualizar_clase_service(&pool, clase, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn eliminar_clase_handler_command(
    pool: State<'_, SqlitePool>,
    id: String,
) -> Result<String, DbError> {
    let result = eliminar_clase_service(&pool, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
