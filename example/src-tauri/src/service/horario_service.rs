use crate::error::DbError;
use crate::modelos::entidades::Horarios;
use crate::repository::horario_repository::{
    crear_horario_repository, eliminar_horario_repository,
    obtener_horario_repository, obtener_todos_horario_repository,
    actualizar_horario_repository,
};
use sqlx::SqlitePool;
use uuid::Uuid;

pub async fn crear_horario_service(
    pool: &SqlitePool,
    mut horario: Horarios,
) -> Result<Horarios, DbError> {
    if horario.clase_id.trim().is_empty() {
        return Err(DbError::Validation(
            "La clase es obligatoria".into(),
        ));
    }
    if horario.salon.trim().is_empty() {
        return Err(DbError::Validation(
            "El salón es obligatorio".into(),
        ));
    }
    if horario.dia_semana < 1 || horario.dia_semana > 7 {
        return Err(DbError::Validation(
            "El día de la semana debe estar entre 1 y 7".into(),
        ));
    }

    horario.id = Uuid::new_v4().to_string();
    let result = crear_horario_repository(pool, &horario).await?;
    Ok(result)
}

pub async fn obtener_horario_service(
    pool: &SqlitePool,
    clase_id: Option<String>,
) -> Result<Vec<Horarios>, DbError> {
    let result = match clase_id {
        Some(id) if !id.is_empty() => {
            obtener_horario_repository(pool, &id).await?
        }
        _ => obtener_todos_horario_repository(pool).await?,
    };
    Ok(result)
}

pub async fn eliminar_horario_service(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de horario no puede estar vacío".into(),
        ));
    }
    let result = eliminar_horario_repository(pool, id).await?;
    Ok(result)
}

pub async fn actualizar_horario_service(
    pool: &SqlitePool,
    horario: Horarios,
    id: &str,
) -> Result<Horarios, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de horario no puede estar vacío".into(),
        ));
    }
    if horario.clase_id.trim().is_empty() {
        return Err(DbError::Validation(
            "La clase es obligatoria".into(),
        ));
    }
    if horario.salon.trim().is_empty() {
        return Err(DbError::Validation(
            "El salón es obligatorio".into(),
        ));
    }
    if horario.dia_semana < 1 || horario.dia_semana > 7 {
        return Err(DbError::Validation(
            "El día de la semana debe estar entre 1 y 7".into(),
        ));
    }
    let result = actualizar_horario_repository(pool, &horario, id).await?;
    Ok(result)
}
