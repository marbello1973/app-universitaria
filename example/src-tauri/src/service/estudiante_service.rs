use crate::error::DbError;
use crate::modelos::entidades::Estudiantes;
use crate::repository::estudiante_repository::{
    actualizar_estudiante_repository, crear_estudiante_repository,
    eliminar_estudiante_repository, obtener_estudiante_repository,
    obtener_todos_estudiante_repository,
};
use sqlx::SqlitePool;

pub async fn crear_estudiante_service(
    pool: &SqlitePool,
    estudiante: Estudiantes,
) -> Result<Estudiantes, DbError> {
    if estudiante.nombre.trim().is_empty() {
        return Err(DbError::Validation(
            "El nombre no puede estar vacío".into(),
        ));
    }
    if estudiante.codigo.trim().is_empty() {
        return Err(DbError::Validation(
            "El código del estudiante es obligatorio".into(),
        ));
    }

    let result = crear_estudiante_repository(pool, &estudiante).await?;
    Ok(result)
}

pub async fn obtener_estudiante_service(
    pool: &SqlitePool,
    item: Option<String>,
) -> Result<Vec<Estudiantes>, DbError> {
    let result = match item {
        Some(item) if !item.is_empty() => {
            obtener_estudiante_repository(pool, &item).await?
        }
        _ => obtener_todos_estudiante_repository(pool).await?,
    };
    Ok(result)
}

pub async fn actualizar_estudiante_service(
    pool: &SqlitePool,
    estudiante: Estudiantes,
    id: &str,
) -> Result<Estudiantes, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de estudiante no puede estar vacío".into(),
        ));
    }
    if estudiante.nombre.trim().is_empty() {
        return Err(DbError::Validation(
            "El nombre no puede estar vacío".into(),
        ));
    }
    if estudiante.codigo.trim().is_empty() {
        return Err(DbError::Validation(
            "El código del estudiante es obligatorio".into(),
        ));
    }
    let result = actualizar_estudiante_repository(pool, &estudiante, id).await?;
    Ok(result)
}

pub async fn eliminar_estudiante_service(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de estudiante no puede estar vacío".into(),
        ));
    }
    let result = eliminar_estudiante_repository(pool, id).await?;
    Ok(result)
}
