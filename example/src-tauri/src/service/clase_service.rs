use crate::error::DbError;
use crate::modelos::entidades::Clases;
use crate::repository::clase_repository::{
    actualizar_clase_repository, crear_clase_repository, eliminar_clase_repository,
    obtener_clase_repository, obtener_clases_por_periodo_repository,
    obtener_todos_clase_repository,
};
use sqlx::SqlitePool;
use uuid::Uuid;

pub async fn crear_clase_service(
    pool: &SqlitePool,
    mut clase: Clases,
) -> Result<Clases, DbError> {
    if clase.materia_id.trim().is_empty() {
        return Err(DbError::Validation(
            "La materia es obligatoria".into(),
        ));
    }
    if clase.periodo_id.trim().is_empty() {
        return Err(DbError::Validation(
            "El período es obligatorio".into(),
        ));
    }
    if clase.instructor.trim().is_empty() {
        return Err(DbError::Validation(
            "El instructor es obligatorio".into(),
        ));
    }
    if clase.grupo.trim().is_empty() {
        return Err(DbError::Validation(
            "El grupo es obligatorio".into(),
        ));
    }

    clase.id = Uuid::new_v4().to_string();
    let result = crear_clase_repository(pool, &clase).await?;
    Ok(result)
}

pub async fn obtener_clase_service(
    pool: &SqlitePool,
    item: Option<String>,
) -> Result<Vec<Clases>, DbError> {
    let result = match item {
        Some(item) if !item.is_empty() => {
            obtener_clase_repository(pool, &item).await?
        }
        _ => obtener_todos_clase_repository(pool).await?,
    };
    Ok(result)
}

pub async fn obtener_clases_por_periodo_service(
    pool: &SqlitePool,
    periodo_id: &str,
) -> Result<Vec<Clases>, DbError> {
    let result = obtener_clases_por_periodo_repository(pool, periodo_id).await?;
    Ok(result)
}

pub async fn actualizar_clase_service(
    pool: &SqlitePool,
    clase: Clases,
    id: &str,
) -> Result<Clases, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de clase no puede estar vacío".into(),
        ));
    }
    let result = actualizar_clase_repository(pool, &clase, id).await?;
    Ok(result)
}

pub async fn eliminar_clase_service(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de clase no puede estar vacío".into(),
        ));
    }
    let result = eliminar_clase_repository(pool, id).await?;
    Ok(result)
}
