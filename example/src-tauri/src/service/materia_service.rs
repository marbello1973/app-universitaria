use crate::error::DbError;
use crate::modelos::entidades::{CrearMateria, Materias};
use crate::repository::materia_repository::{
    actualizar_materia_repository, crear_materia_repository, eliminar_materia_repository,
    obtener_materia_repository, obtener_todos_materia_repository,
};
use sqlx::SqlitePool;

pub async fn crear_materia_service(
    pool: &SqlitePool,
    materia: CrearMateria,
) -> Result<Materias, DbError> {
    if materia.nombre.trim().is_empty() {
        return Err(DbError::Validation("El nombre no puede estar vacio".into()));
    }
    if materia.codigo.trim().is_empty() {
        return Err(DbError::Validation("Código de materia obligatorio".into()));
    }
    if materia.creditos <= 0 {
        return Err(DbError::Validation(
            "Los creditos deben ser mayor a '0'".into(),
        ));
    }

    let result = crear_materia_repository(pool, &materia).await?;
    Ok(result)
}

pub async fn obtener_materia_service(
    pool: &SqlitePool,
    item: Option<String>,
) -> Result<Vec<Materias>, DbError> {
    let result = match item {
        Some(item) if !item.is_empty() => obtener_materia_repository(pool, &item).await?,
        _ => obtener_todos_materia_repository(pool).await?,
    };
    Ok(result)
}

pub async fn eliminar_materia_service(pool: &SqlitePool, id: &str) -> Result<String, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de materia no puede estar vacio".into(),
        ));
    }
    let result = eliminar_materia_repository(pool, id).await?;
    Ok(result)
}

pub async fn actualizar_materia_service(
    pool: &SqlitePool,
    materia: Materias,
    id: &str,
) -> Result<Materias, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de materia no puede estar vacio".into(),
        ));
    }
    if materia.nombre.trim().is_empty() {
        return Err(DbError::Validation("El nombre no puede estar vacio".into()));
    }
    if materia.codigo.trim().is_empty() {
        return Err(DbError::Validation("Código de materia obligatorio".into()));
    }
    if materia.creditos <= 0 {
        return Err(DbError::Validation(
            "Los creditos deben ser mayor a '0'".into(),
        ));
    }
    let result = actualizar_materia_repository(pool, &materia, id).await?;
    Ok(result)
}
