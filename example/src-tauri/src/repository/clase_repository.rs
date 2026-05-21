use crate::{error::DbError, modelos::entidades::Clases};
use sqlx::{Sqlite, SqlitePool};
use uuid::Uuid;

pub async fn crear_clase_repository(
    pool: &SqlitePool,
    clase: &Clases,
) -> Result<Clases, DbError> {
    let nuevo_id = Uuid::new_v4().to_string();
    sqlx::query(
        r#"
        INSERT INTO clases (
            id,
            materia_id, 
            periodo_id, 
            instructor, 
            grupo, 
            cupo_maximo, 
            aula,
            estado
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"#,
    )
    .bind(&nuevo_id)
    .bind(&clase.materia_id)
    .bind(&clase.periodo_id)
    .bind(&clase.instructor)
    .bind(&clase.grupo)
    .bind(&clase.cupo_maximo)
    .bind(&clase.aula)
    .bind(clase.estado)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let clase_creada = sqlx::query_as::<_, Clases>("SELECT * FROM clases WHERE id = ?")
        .bind(&nuevo_id)
        .fetch_one(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(clase_creada)
}

pub async fn obtener_clase_repository(
    pool: &SqlitePool,
    item: &str,
) -> Result<Vec<Clases>, DbError> {
    let pattern = format!("%{}%", item);
    let result = sqlx::query_as::<Sqlite, Clases>(
        r#"
        SELECT * FROM clases
        WHERE 
            instructor LIKE ?1 OR
            grupo LIKE ?1 
        ORDER BY created_at DESC
        "#,
    )
    .bind(&pattern)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_todos_clase_repository(
    pool: &SqlitePool,
) -> Result<Vec<Clases>, DbError> {
    let result = sqlx::query_as::<Sqlite, Clases>(
        "SELECT * FROM clases ORDER BY created_at DESC"
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_clases_por_periodo_repository(
    pool: &SqlitePool,
    periodo_id: &str,
) -> Result<Vec<Clases>, DbError> {
    let result = sqlx::query_as::<Sqlite, Clases>(
        "SELECT * FROM clases WHERE periodo_id = ? ORDER BY grupo ASC"
    )
    .bind(periodo_id)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn actualizar_clase_repository(
    pool: &SqlitePool,
    clase: &Clases,
    id: &str,
) -> Result<Clases, DbError> {
    sqlx::query(
        r#"
        UPDATE clases SET
            materia_id = ?, 
            periodo_id = ?, 
            instructor = ?, 
            grupo = ?, 
            cupo_maximo = ?,
            aula = ?,
            estado = ?
        WHERE id = ?"#,
    )
    .bind(&clase.materia_id)
    .bind(&clase.periodo_id)
    .bind(&clase.instructor)
    .bind(&clase.grupo)
    .bind(&clase.cupo_maximo)
    .bind(&clase.aula)
    .bind(&clase.estado)
    .bind(id)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let clase_actualizada = sqlx::query_as::<_, Clases>(
        "SELECT * FROM clases WHERE id = ?"
    )
    .bind(id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(clase_actualizada)
}

pub async fn eliminar_clase_repository(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    let result = sqlx::query("DELETE FROM clases WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    if result.rows_affected() == 0 {
        return Err(DbError::Query("Clase no encontrada".into()));
    };

    Ok("Clase eliminada exitosamente".to_string())
}
