use crate::{error::DbError, modelos::entidades::Estudiantes};
use sqlx::{Sqlite, SqlitePool};
use uuid::Uuid;

pub async fn crear_estudiante_repository(
    pool: &SqlitePool,
    estudiante: &Estudiantes,
) -> Result<Estudiantes, DbError> {
    let nuevo_id = Uuid::new_v4().to_string();
    sqlx::query(
        r#"
        INSERT INTO estudiantes (
            id,
            codigo, 
            nombre, 
            email, 
            telefono, 
            direccion, 
            fecha_nacimiento,
            estado
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"#,
    )
    .bind(&nuevo_id)
    .bind(&estudiante.codigo)
    .bind(&estudiante.nombre)
    .bind(&estudiante.email)
    .bind(&estudiante.telefono)
    .bind(&estudiante.direccion)
    .bind(&estudiante.fecha_nacimiento)
    .bind(estudiante.estado)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let estudiante_creado = sqlx::query_as::<_, Estudiantes>(
        "SELECT * FROM estudiantes WHERE id = ?"
    )
    .bind(&nuevo_id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(estudiante_creado)
}

pub async fn obtener_estudiante_repository(
    pool: &SqlitePool,
    item: &str,
) -> Result<Vec<Estudiantes>, DbError> {
    let pattern = format!("%{}%", item);
    let result = sqlx::query_as::<Sqlite, Estudiantes>(
        r#"
        SELECT 
            id, 
            codigo,
            nombre,
            email,
            telefono,
            direccion,
            fecha_nacimiento,
            estado,
            fecha_registro,
            created_at,
            updated_at
        FROM estudiantes
        WHERE 
            nombre LIKE ?1 OR
            codigo LIKE ?1 OR
            email LIKE ?1 
        ORDER BY 
        CASE 
            WHEN nombre = ?2 THEN 0
            WHEN codigo = ?2 THEN 1
            ELSE 2
        END,
        nombre ASC
        "#,
    )
    .bind(&pattern)
    .bind(item)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_todos_estudiante_repository(
    pool: &SqlitePool,
) -> Result<Vec<Estudiantes>, DbError> {
    let result = sqlx::query_as::<Sqlite, Estudiantes>(
        r#"
        SELECT 
            id, 
            codigo,
            nombre,
            email,
            telefono,
            direccion,
            fecha_nacimiento,
            estado,
            fecha_registro,
            created_at,
            updated_at
        FROM estudiantes
        ORDER BY nombre ASC
        "#,
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn actualizar_estudiante_repository(
    pool: &SqlitePool,
    estudiante: &Estudiantes,
    id: &str,
) -> Result<Estudiantes, DbError> {
    sqlx::query(
        r#"
        UPDATE estudiantes SET
            codigo = ?, 
            nombre = ?, 
            email = ?, 
            telefono = ?, 
            direccion = ?,
            fecha_nacimiento = ?,
            estado = ?
        WHERE id = ?"#,
    )
    .bind(&estudiante.codigo)
    .bind(&estudiante.nombre)
    .bind(&estudiante.email)
    .bind(&estudiante.telefono)
    .bind(&estudiante.direccion)
    .bind(&estudiante.fecha_nacimiento)
    .bind(&estudiante.estado)
    .bind(id)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let estudiante_actualizado = sqlx::query_as::<_, Estudiantes>(
        "SELECT * FROM estudiantes WHERE id = ?"
    )
    .bind(id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(estudiante_actualizado)
}

pub async fn eliminar_estudiante_repository(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    let result = sqlx::query("DELETE FROM estudiantes WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    if result.rows_affected() == 0 {
        return Err(DbError::Query("Estudiante no encontrado".into()));
    };

    Ok("Estudiante eliminado exitosamente".to_string())
}
