use crate::{error::DbError, modelos::entidades::Usuarios};
use sqlx::{Sqlite, SqlitePool};
use uuid::Uuid;

pub async fn crear_usuario_repository(
    pool: &SqlitePool,
    usuario: &Usuarios,
) -> Result<Usuarios, DbError> {
    let nuevo_id = Uuid::new_v4().to_string();
    sqlx::query(
        r#"
        INSERT INTO usuarios (
            id,
            nombre, 
            email, 
            rol, 
            estado
        ) VALUES (?, ?, ?, ?, ?)"#,
    )
    .bind(&nuevo_id)
    .bind(&usuario.nombre)
    .bind(&usuario.email)
    .bind(&usuario.rol)
    .bind(usuario.estado)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let usuario_creado = sqlx::query_as::<_, Usuarios>(
        "SELECT * FROM usuarios WHERE id = ?"
    )
    .bind(&nuevo_id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(usuario_creado)
}

pub async fn obtener_usuario_repository(
    pool: &SqlitePool,
    item: &str,
) -> Result<Vec<Usuarios>, DbError> {
    let pattern = format!("%{}%", item);
    let result = sqlx::query_as::<Sqlite, Usuarios>(
        r#"
        SELECT * FROM usuarios
        WHERE 
            nombre LIKE ?1 OR
            email LIKE ?1 
        ORDER BY nombre ASC
        "#,
    )
    .bind(&pattern)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_todos_usuario_repository(
    pool: &SqlitePool,
) -> Result<Vec<Usuarios>, DbError> {
    let result = sqlx::query_as::<Sqlite, Usuarios>(
        "SELECT * FROM usuarios ORDER BY nombre ASC"
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn actualizar_usuario_repository(
    pool: &SqlitePool,
    usuario: &Usuarios,
    id: &str,
) -> Result<Usuarios, DbError> {
    sqlx::query(
        r#"
        UPDATE usuarios SET
            nombre = ?, 
            email = ?, 
            rol = ?, 
            estado = ?
        WHERE id = ?"#,
    )
    .bind(&usuario.nombre)
    .bind(&usuario.email)
    .bind(&usuario.rol)
    .bind(usuario.estado)
    .bind(id)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let usuario_actualizado = sqlx::query_as::<_, Usuarios>(
        "SELECT * FROM usuarios WHERE id = ?"
    )
    .bind(id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(usuario_actualizado)
}

pub async fn eliminar_usuario_repository(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    let result = sqlx::query("DELETE FROM usuarios WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    if result.rows_affected() == 0 {
        return Err(DbError::Query("Usuario no encontrado".into()));
    }

    Ok("Usuario eliminado exitosamente".to_string())
}
