use crate::error::DbError;
use crate::modelos::entidades::{Asistencia, AsistenciaDetallada};
use crate::service::asistencia_service::{
    registrar_asistencia_service,
    obtener_asistencia_clase_fecha_service,
    obtener_asistencia_estudiante_service,
};
use sqlx::SqlitePool;
use tauri::State;

#[tauri::command]
pub async fn registrar_asistencia_handler_command(
    pool: State<'_, SqlitePool>,
    asistencia: Asistencia,
) -> Result<Asistencia, DbError> {
    registrar_asistencia_service(&pool, asistencia).await
}

#[tauri::command]
pub async fn obtener_asistencia_clase_fecha_handler_command(
    pool: State<'_, SqlitePool>,
    clase_id: String,
    fecha: Option<String>,
) -> Result<Vec<AsistenciaDetallada>, DbError> {
    obtener_asistencia_clase_fecha_service(&pool, &clase_id, fecha).await
}

#[tauri::command]
pub async fn obtener_asistencia_estudiante_handler_command(
    pool: State<'_, SqlitePool>,
    estudiante_id: String,
) -> Result<Vec<AsistenciaDetallada>, DbError> {
    obtener_asistencia_estudiante_service(&pool, &estudiante_id).await
}
