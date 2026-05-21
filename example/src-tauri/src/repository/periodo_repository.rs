use crate::{error::DbError, modelos::entidades::Periodos};
use sqlx::{Sqlite, SqlitePool};

pub async fn crear_periodo_repository(
    pool: &SqlitePool,
    periodo: &Periodos,
) -> Result<(), DbError> {
    sqlx::query(
        r#"
        INSERT INTO periodos (
            id, 
            nombre, 
            estado, 
            fecha_inicio, 
            fecha_fin, 
            fecha_creacion
        ) VALUES (?, ?, ?, ?, ?, ?)"#,
    )
    .bind(periodo.id.to_string())
    .bind(&periodo.nombre)
    .bind(periodo.estado)
    .bind(&periodo.fecha_inicio)
    .bind(&periodo.fecha_fin)
    .bind(&periodo.fecha_creacion)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    Ok(())
}

pub async fn obtener_periodo_repository(
    pool: &SqlitePool,
    find_item: &str,
) -> Result<Vec<Periodos>, DbError> {
    let pattern = format!("%{}%", find_item);
    let result = sqlx::query_as::<Sqlite, Periodos>(
        r#"
        SELECT 
            id, 
            nombre, 
            estado, 
            fecha_inicio, 
            fecha_fin, 
            fecha_creacion,
            usuario_creador,
            fecha_cierre,
            motivo_cierre,
            fecha_actualizacion,
            usuario_actualizacion,
            observaciones,
            created_at,
            updated_at
        FROM periodos
        WHERE 
            nombre LIKE ?1 OR
            fecha_inicio LIKE ?1 
        ORDER BY 
        CASE 
            WHEN nombre = ?2 THEN 0
            WHEN fecha_inicio = ?2 THEN 1
            ELSE 2
        END,
        fecha_inicio DESC
        "#,
    )
    .bind(&pattern)
    .bind(find_item)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_todos_periodo_repository(pool: &SqlitePool) -> Result<Vec<Periodos>, DbError> {
    let result = sqlx::query_as::<Sqlite, Periodos>(
        r#"
        SELECT 
            id, 
            nombre, 
            estado, 
            fecha_inicio, 
            fecha_fin, 
            fecha_creacion,
            usuario_creador,
            fecha_cierre,
            motivo_cierre,
            fecha_actualizacion,
            usuario_actualizacion,
            observaciones,
            created_at,
            updated_at
        FROM periodos 
        ORDER BY fecha_inicio DESC
        "#,
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn update_periodo_repository(
    pool: &SqlitePool,
    periodo: &Periodos,
) -> Result<Periodos, DbError> {
    sqlx::query(
        r#"
        UPDATE periodos
        SET 
            nombre = ?, 
            estado = ?, 
            fecha_inicio = ?, 
            fecha_fin = ?,
            fecha_creacion = ?,
            usuario_creador = ?,
            fecha_cierre = ?,
            motivo_cierre = ?,
            fecha_actualizacion = ?,
            usuario_actualizacion = ?,
            observaciones = ?
        WHERE id = ?
        "#,
    )
    .bind(&periodo.nombre)
    .bind(periodo.estado)
    .bind(&periodo.fecha_inicio)
    .bind(&periodo.fecha_fin)
    .bind(&periodo.fecha_creacion)
    .bind(&periodo.usuario_creador)
    .bind(&periodo.fecha_cierre)
    .bind(&periodo.motivo_cierre)
    .bind(&periodo.fecha_actualizacion)
    .bind(&periodo.usuario_actualizacion)
    .bind(&periodo.observaciones)
    .bind(&periodo.id)
    .execute(pool)
    .await
    .map_err(|error| DbError::Database(error.to_string()))?;

    let periodo_actualizado = sqlx::query_as::<_, Periodos>(
        "SELECT * FROM periodos WHERE id = ?"
    )
    .bind(&periodo.id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(periodo_actualizado)
}

pub async fn delete_periodo_repository(pool: &SqlitePool, id: &str) -> Result<(), DbError> {
    let result = sqlx::query("DELETE FROM periodos WHERE id = ?1")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|error| DbError::Database(error.to_string()))?;

    if result.rows_affected() == 0 {
        return Err(DbError::Database("Periodo no encontrado".into()));
    }
    Ok(())
}
