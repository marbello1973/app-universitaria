use crate::{error::DbError, modelos::entidades::{Matriculas, MatriculaDetallada}};
use sqlx::{Sqlite, SqlitePool};
use uuid::Uuid;

pub async fn obtener_matriculas_detalladas_repository(
    pool: &SqlitePool,
) -> Result<Vec<MatriculaDetallada>, DbError> {
    let result = sqlx::query_as::<Sqlite, MatriculaDetallada>(
        "SELECT * FROM v_matriculas_detalladas ORDER BY fecha_matricula DESC"
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn existe_matricula_repository(
    pool: &SqlitePool,
    estudiante_id: &str,
    clase_id: &str,
) -> Result<bool, DbError> {
    let result = sqlx::query(
        "SELECT 1 FROM matriculas WHERE estudiante_id = ? AND clase_id = ?"
    )
    .bind(estudiante_id)
    .bind(clase_id)
    .fetch_optional(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result.is_some())
}

pub async fn crear_matricula_repository(
    pool: &SqlitePool,
    matricula: &Matriculas,
) -> Result<Matriculas, DbError> {
    let nuevo_id = Uuid::new_v4().to_string();
    sqlx::query(
        r#"
        INSERT INTO matriculas (
            id,
            estudiante_id, 
            clase_id, 
            estado, 
            tipo_matricula, 
            observaciones
        ) VALUES (?, ?, ?, ?, ?, ?)"#,
    )
    .bind(&nuevo_id)
    .bind(&matricula.estudiante_id)
    .bind(&matricula.clase_id)
    .bind(matricula.estado)
    .bind(&matricula.tipo_matricula)
    .bind(&matricula.observaciones)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let matricula_creada = sqlx::query_as::<_, Matriculas>(
        "SELECT * FROM matriculas WHERE id = ?"
    )
    .bind(&nuevo_id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(matricula_creada)
}

pub async fn obtener_matricula_repository(
    pool: &SqlitePool,
    estudiante_id: &str,
) -> Result<Vec<Matriculas>, DbError> {
    let result = sqlx::query_as::<Sqlite, Matriculas>(
        "SELECT * FROM matriculas WHERE estudiante_id = ? ORDER BY fecha_matricula DESC"
    )
    .bind(estudiante_id)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_todos_matricula_repository(
    pool: &SqlitePool,
) -> Result<Vec<Matriculas>, DbError> {
    let result = sqlx::query_as::<Sqlite, Matriculas>(
        "SELECT * FROM matriculas ORDER BY fecha_matricula DESC"
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_matriculas_por_clase_repository(
    pool: &SqlitePool,
    clase_id: &str,
) -> Result<Vec<Matriculas>, DbError> {
    let result = sqlx::query_as::<Sqlite, Matriculas>(
        "SELECT * FROM matriculas WHERE clase_id = ? ORDER BY fecha_matricula DESC"
    )
    .bind(clase_id)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn eliminar_matricula_repository(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    let result = sqlx::query("DELETE FROM matriculas WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    if result.rows_affected() == 0 {
        return Err(DbError::Query("Matrícula no encontrada".into()));
    }

    Ok("Matrícula eliminada exitosamente".to_string())
}

pub async fn actualizar_matricula_repository(
    pool: &SqlitePool,
    matricula: &Matriculas,
    id: &str,
) -> Result<Matriculas, DbError> {
    sqlx::query(
        r#"
        UPDATE matriculas SET
            estudiante_id = ?, 
            clase_id = ?, 
            estado = ?,
            tipo_matricula = ?,
            observaciones = ?
        WHERE id = ?"#,
    )
    .bind(&matricula.estudiante_id)
    .bind(&matricula.clase_id)
    .bind(matricula.estado)
    .bind(&matricula.tipo_matricula)
    .bind(&matricula.observaciones)
    .bind(id)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let matricula_actualizada = sqlx::query_as::<_, Matriculas>(
        "SELECT * FROM matriculas WHERE id = ?"
    )
    .bind(id)
    .fetch_one(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(matricula_actualizada)
}
