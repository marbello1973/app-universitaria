use crate::{
    error::DbError,
    modelos::entidades::{CrearPeriodo, Periodos},
    service::periodo_service::{
        crear_periodo_service, delete_periodo_service, obtener_periodo_service,
        update_periodo_service,
    },
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn crear_periodo_handler_command(
    pool: State<'_, SqlitePool>,
    periodo: CrearPeriodo,
) -> Result<String, DbError> {
    crear_periodo_service(&pool, periodo).await
}

#[tauri::command]
pub async fn obtener_periodo_handler_command(
    pool: State<'_, SqlitePool>,
    item: Option<String>,
) -> Result<Vec<Periodos>, DbError> {
    let result = obtener_periodo_service(&pool, item)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

#[tauri::command]
pub async fn update_periodo_handler_command(
    pool: State<'_, SqlitePool>,
    periodo: Periodos,
) -> Result<Periodos, DbError> {
    let result = update_periodo_service(&pool, &periodo).await?;
    Ok(result)
}

#[tauri::command]
pub async fn delete_periodo_handler_command(
    pool: State<'_, SqlitePool>,
    id: String,
) -> Result<(), DbError> {
    let result = delete_periodo_service(&pool, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
