use crate::error::DbError;
use crate::modelos::entidades::Usuarios;
use crate::repository::usuario_repository::{
    crear_usuario_repository, obtener_todos_usuario_repository,
    obtener_usuario_repository, actualizar_usuario_repository, eliminar_usuario_repository,
};
use sqlx::SqlitePool;
use uuid::Uuid;

pub async fn crear_usuario_service(
    pool: &SqlitePool,
    mut usuario: Usuarios,
) -> Result<Usuarios, DbError> {
    if usuario.nombre.trim().is_empty() {
        return Err(DbError::Validation(
            "El nombre es obligatorio".into(),
        ));
    }
    if usuario.email.trim().is_empty() {
        return Err(DbError::Validation(
            "El email es obligatorio".into(),
        ));
    }
    if usuario.rol.trim().is_empty() {
        return Err(DbError::Validation(
            "El rol es obligatorio".into(),
        ));
    }

    let valid_roles = ["admin", "profesor", "coordinador", "secretaria"];
    if !valid_roles.contains(&usuario.rol.as_str()) {
        return Err(DbError::Validation(
            "El rol debe ser: admin, profesor, coordinador o secretaria".into(),
        ));
    }

    usuario.id = Uuid::new_v4().to_string();
    let result = crear_usuario_repository(pool, &usuario).await?;
    Ok(result)
}

pub async fn obtener_usuario_service(
    pool: &SqlitePool,
    item: Option<String>,
) -> Result<Vec<Usuarios>, DbError> {
    let result = match item {
        Some(item) if !item.is_empty() => {
            obtener_usuario_repository(pool, &item).await?
        }
        _ => obtener_todos_usuario_repository(pool).await?,
    };
    Ok(result)
}

pub async fn actualizar_usuario_service(
    pool: &SqlitePool,
    usuario: Usuarios,
    id: &str,
) -> Result<Usuarios, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de usuario no puede estar vacío".into(),
        ));
    }
    if usuario.nombre.trim().is_empty() {
        return Err(DbError::Validation(
            "El nombre es obligatorio".into(),
        ));
    }
    if usuario.email.trim().is_empty() {
        return Err(DbError::Validation(
            "El email es obligatorio".into(),
        ));
    }
    if usuario.rol.trim().is_empty() {
        return Err(DbError::Validation(
            "El rol es obligatorio".into(),
        ));
    }

    let valid_roles = ["admin", "profesor", "coordinador", "secretaria"];
    if !valid_roles.contains(&usuario.rol.as_str()) {
        return Err(DbError::Validation(
            "El rol debe ser: admin, profesor, coordinador o secretaria".into(),
        ));
    }

    let result = actualizar_usuario_repository(pool, &usuario, id).await?;
    Ok(result)
}

pub async fn eliminar_usuario_service(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de usuario no puede estar vacío".into(),
        ));
    }
    let result = eliminar_usuario_repository(pool, id).await?;
    Ok(result)
}
