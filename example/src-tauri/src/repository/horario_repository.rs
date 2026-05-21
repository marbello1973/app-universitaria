use crate::{error::DbError, modelos::entidades::Horarios};
use sqlx::{Sqlite, SqlitePool};
use uuid::Uuid;

pub async fn crear_horario_repository(
    pool: &SqlitePool,
    horario: &Horarios,
) -> Result<Horarios, DbError> {
    let nuevo_id = Uuid::new_v4().to_string();
    sqlx::query(
        r#"
        INSERT INTO horarios (
            id,
            clase_id, 
            dia_semana, 
            hora_inicio, 
            hora_final, 
            salon, 
            tipo_clase,
            frecuencia
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"#,
    )
    .bind(&nuevo_id)
    .bind(&horario.clase_id)
    .bind(&horario.dia_semana)
    .bind(&horario.hora_inicio)
    .bind(&horario.hora_final)
    .bind(&horario.salon)
    .bind(&horario.tipo_clase)
    .bind(&horario.frecuencia)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let horario_creado = sqlx::query_as::<_, Horarios>(
        "SELECT * FROM horarios WHERE id = ?"
    )
    .bind(&nuevo_id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(horario_creado)
}

pub async fn obtener_horario_repository(
    pool: &SqlitePool,
    clase_id: &str,
) -> Result<Vec<Horarios>, DbError> {
    let result = sqlx::query_as::<Sqlite, Horarios>(
        "SELECT * FROM horarios WHERE clase_id = ? ORDER BY dia_semana, hora_inicio"
    )
    .bind(clase_id)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_todos_horario_repository(
    pool: &SqlitePool,
) -> Result<Vec<Horarios>, DbError> {
    let result = sqlx::query_as::<Sqlite, Horarios>(
        "SELECT * FROM horarios ORDER BY dia_semana, hora_inicio"
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn eliminar_horario_repository(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    let result = sqlx::query("DELETE FROM horarios WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    if result.rows_affected() == 0 {
        return Err(DbError::Query("Horario no encontrado".into()));
    }

    Ok("Horario eliminado exitosamente".to_string())
}

pub async fn actualizar_horario_repository(
    pool: &SqlitePool,
    horario: &Horarios,
    id: &str,
) -> Result<Horarios, DbError> {
    sqlx::query(
        r#"
        UPDATE horarios SET
            clase_id = ?, 
            dia_semana = ?, 
            hora_inicio = ?, 
            hora_final = ?, 
            salon = ?,
            tipo_clase = ?,
            frecuencia = ?
        WHERE id = ?"#,
    )
    .bind(&horario.clase_id)
    .bind(&horario.dia_semana)
    .bind(&horario.hora_inicio)
    .bind(&horario.hora_final)
    .bind(&horario.salon)
    .bind(&horario.tipo_clase)
    .bind(&horario.frecuencia)
    .bind(id)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let horario_actualizado = sqlx::query_as::<_, Horarios>(
        "SELECT * FROM horarios WHERE id = ?"
    )
    .bind(id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(horario_actualizado)
}
