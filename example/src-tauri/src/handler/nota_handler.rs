use crate::error::DbError;
use crate::modelos::entidades::Notas;
use crate::service::nota_service::{
    actualizar_nota_service, crear_nota_service, eliminar_nota_service,
    obtener_nota_service, guardar_notas_batch_service,
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn guardar_notas_batch_handler_command(
    pool: State<'_, SqlitePool>,
    notas: Vec<Notas>,
) -> Result<String, DbError> {
    guardar_notas_batch_service(&pool, notas).await
}

#[tauri::command]
pub async fn crear_nota_handler_command(
    pool: State<'_, SqlitePool>,
    nota: Notas,
) -> Result<Notas, DbError> {
    let result = crear_nota_service(&pool, nota)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn obtener_nota_handler_command(
    pool: State<'_, SqlitePool>,
    matricula_id: Option<String>,
    clase_id: Option<String>,
) -> Result<Vec<Notas>, DbError> {
    let result = obtener_nota_service(&pool, matricula_id, clase_id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn actualizar_nota_handler_command(
    pool: State<'_, SqlitePool>,
    nota: Notas,
    id: String,
) -> Result<Notas, DbError> {
    let result = actualizar_nota_service(&pool, nota, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn eliminar_nota_handler_command(
    pool: State<'_, SqlitePool>,
    id: String,
) -> Result<String, DbError> {
    let result = eliminar_nota_service(&pool, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
