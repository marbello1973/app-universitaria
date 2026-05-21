use crate::error::DbError;
use crate::modelos::entidades::{CrearMateria, Materias};
use crate::service::materia_service::{
    actualizar_materia_service, crear_materia_service,
    obtener_materia_service,
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn crear_materia_handler_command(
    state: State<'_, SqlitePool>,
    materia: CrearMateria,
) -> Result<Materias, DbError> {
    match crear_materia_service(&state, materia).await {
        Ok(materia_creada) => Ok(materia_creada),
        Err(e) => {
            tracing::error!("Error crear materia: {:?}", e);
            Err(e)
        }
    }
}

#[tauri::command]
pub async fn obtener_materia_handler_command(
    pool: State<'_, SqlitePool>,
    item: Option<String>,
) -> Result<Vec<Materias>, DbError> {
    let result = obtener_materia_service(&pool, item)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

#[tauri::command]
pub async fn eliminar_materia_handler_command(
    pool: State<'_, SqlitePool>,
    id: String,
) -> Result<String, DbError> {
    let result = crate::service::materia_service::eliminar_materia_service(&pool, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

#[tauri::command]
pub async fn actualizar_materia_handler_command(
    pool: State<'_, SqlitePool>,
    materia: Materias,
    id: String,
) -> Result<Materias, DbError> {
    let result = actualizar_materia_service(&pool, materia, &id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
