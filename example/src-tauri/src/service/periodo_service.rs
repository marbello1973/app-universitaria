use crate::error::DbError;
use crate::modelos::entidades::{CrearPeriodo, Periodos};
use crate::repository::periodo_repository::{
    crear_periodo_repository, delete_periodo_repository, obtener_periodo_repository,
    obtener_todos_periodo_repository, update_periodo_repository,
};
use crate::validation::name::Name;
use chrono::Utc;
use sqlx::SqlitePool;
use uuid::Uuid;

pub async fn crear_periodo_service(
    pool: &SqlitePool,
    crear_periodo: CrearPeriodo,
) -> Result<String, DbError> {
    Name::new(&crear_periodo.nombre)?;

    if crear_periodo.fecha_inicio > crear_periodo.fecha_fin {
        return Err(DbError::Validation(
            "La fecha inicio no puede ser mayor fecha fin".to_string(),
        ));
    }

    let periodo = Periodos {
        id: Uuid::new_v4().to_string(),
        nombre: crear_periodo.nombre,
        estado: true,
        fecha_inicio: crear_periodo.fecha_inicio,
        fecha_fin: crear_periodo.fecha_fin,
        fecha_creacion: Utc::now().to_string(),
        usuario_creador: None,
        fecha_cierre: None,
        motivo_cierre: None,
        fecha_actualizacion: None,
        usuario_actualizacion: None,
        observaciones: None,
        created_at: Utc::now().to_string(),
        updated_at: Utc::now().to_string(),
    };
    crear_periodo_repository(pool, &periodo)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(periodo.id.to_string())
}

pub async fn obtener_periodo_service(
    pool: &SqlitePool,
    find_item: Option<String>,
) -> Result<Vec<Periodos>, DbError> {
    let result = match find_item {
        Some(item) if !item.is_empty() => obtener_periodo_repository(pool, &item).await?,
        _ => obtener_todos_periodo_repository(pool).await?,
    };
    Ok(result)
}

pub async fn update_periodo_service(pool: &SqlitePool, periodo: &Periodos) -> Result<Periodos, DbError> {
    let result = update_periodo_repository(pool, periodo)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}

pub async fn delete_periodo_service(pool: &SqlitePool, id: &str) -> Result<(), DbError> {
    let result = delete_periodo_repository(pool, id)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;
    Ok(result)
}
