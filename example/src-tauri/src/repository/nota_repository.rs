use crate::{error::DbError, modelos::entidades::Notas};
use sqlx::{Sqlite, SqlitePool};
use uuid::Uuid;

pub async fn crear_nota_repository(
    pool: &SqlitePool,
    nota: &Notas,
) -> Result<Notas, DbError> {
    let nuevo_id = Uuid::new_v4().to_string();
    sqlx::query(
        r#"
        INSERT INTO notas (
            id,
            matricula_id, 
            clase_id, 
            tipo_actividad, 
            valor_nota, 
            porcentaje,
            observaciones
        ) VALUES (?, ?, ?, ?, ?, ?, ?)"#,
    )
    .bind(&nuevo_id)
    .bind(&nota.matricula_id)
    .bind(&nota.clase_id)
    .bind(&nota.tipo_actividad)
    .bind(&nota.valor_nota)
    .bind(&nota.porcentaje)
    .bind(&nota.observaciones)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let nota_creada = sqlx::query_as::<_, Notas>(
        "SELECT * FROM notas WHERE id = ?"
    )
    .bind(&nuevo_id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(nota_creada)
}

pub async fn obtener_nota_repository(
    pool: &SqlitePool,
    matricula_id: &str,
) -> Result<Vec<Notas>, DbError> {
    let result = sqlx::query_as::<Sqlite, Notas>(
        "SELECT * FROM notas WHERE matricula_id = ? ORDER BY fecha_registro DESC"
    )
    .bind(matricula_id)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_todos_nota_repository(
    pool: &SqlitePool,
) -> Result<Vec<Notas>, DbError> {
    let result = sqlx::query_as::<Sqlite, Notas>(
        "SELECT * FROM notas ORDER BY fecha_registro DESC"
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_notas_por_clase_repository(
    pool: &SqlitePool,
    clase_id: &str,
) -> Result<Vec<Notas>, DbError> {
    let result = sqlx::query_as::<Sqlite, Notas>(
        "SELECT * FROM notas WHERE clase_id = ? ORDER BY fecha_registro DESC"
    )
    .bind(clase_id)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn actualizar_nota_repository(
    pool: &SqlitePool,
    nota: &Notas,
    id: &str,
) -> Result<Notas, DbError> {
    sqlx::query(
        r#"
        UPDATE notas SET
            tipo_actividad = ?, 
            valor_nota = ?, 
            porcentaje = ?,
            observaciones = ?,
            clase_id = ?,
            matricula_id = ?
        WHERE id = ?"#,
    )
    .bind(&nota.tipo_actividad)
    .bind(&nota.valor_nota)
    .bind(&nota.porcentaje)
    .bind(&nota.observaciones)
    .bind(&nota.clase_id)
    .bind(&nota.matricula_id)
    .bind(id)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let nota_actualizada = sqlx::query_as::<_, Notas>(
        "SELECT * FROM notas WHERE id = ?"
    )
    .bind(id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(nota_actualizada)
}

pub async fn eliminar_nota_repository(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    let result = sqlx::query("DELETE FROM notas WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    if result.rows_affected() == 0 {
        return Err(DbError::Query("Nota no encontrada".into()));
    }

    Ok("Nota eliminada exitosamente".to_string())
}

pub async fn eliminar_notas_por_matricula_repository(
    pool: &SqlitePool,
    matricula_id: &str,
) -> Result<u64, DbError> {
    let result = sqlx::query("DELETE FROM notas WHERE matricula_id = ?")
        .bind(matricula_id)
        .execute(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result.rows_affected())
}
