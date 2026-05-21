use crate::error::DbError;
use crate::modelos::entidades::Usuarios;
use crate::service::usuario_service::{
    crear_usuario_service, obtener_usuario_service,
    actualizar_usuario_service, eliminar_usuario_service,
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn crear_usuario_handler_command(
    pool: State<'_, SqlitePool>,
    usuario: Usuarios,
) -> Result<Usuarios, DbError> {
    let result = crear_usuario_service(&pool, usuario)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn obtener_usuario_handler_command(
    pool: State<'_, SqlitePool>,
    item: Option<String>,
) -> Result<Vec<Usuarios>, DbError> {
    let result = obtener_usuario_service(&pool, item)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn actualizar_usuario_handler_command(
    pool: State<'_, SqlitePool>,
    usuario: Usuarios,
    id: String,
) -> Result<Usuarios, DbError> {
    let result = actualizar_usuario_service(&pool, usuario, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn eliminar_usuario_handler_command(
    pool: State<'_, SqlitePool>,
    id: String,
) -> Result<String, DbError> {
    let result = eliminar_usuario_service(&pool, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
