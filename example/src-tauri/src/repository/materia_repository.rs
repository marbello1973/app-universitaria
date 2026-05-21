use crate::{
    error::DbError,
    modelos::entidades::{CrearMateria, Materias},
};
use sqlx::{Sqlite, SqlitePool};
use uuid::Uuid;

pub async fn crear_materia_repository(
    pool: &SqlitePool,
    materia: &CrearMateria,
) -> Result<Materias, DbError> {
    let nuevo_id = Uuid::new_v4().to_string();
    sqlx::query(
        r#"
        INSERT INTO materias (
            id,
            nombre, 
            creditos, 
            especialidad, 
            codigo, 
            semestre
        ) VALUES (?, ?, ?, ?, ?, ?)"#,
    )
    .bind(&nuevo_id)
    .bind(&materia.nombre)
    .bind(&materia.creditos)
    .bind(&materia.especialidad)
    .bind(&materia.codigo)
    .bind(materia.semestre)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;
    let materia_creada = sqlx::query_as::<_, Materias>("SELECT * FROM materias WHERE id = ?")
        .bind(&nuevo_id)
        .fetch_one(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(materia_creada)
}

pub async fn obtener_materia_repository(
    pool: &SqlitePool,
    item: &str,
) -> Result<Vec<Materias>, DbError> {
    let pattern = format!("%{}%", item);
    let result = sqlx::query_as::<Sqlite, Materias>(
        r#"
        SELECT 
            id, 
            nombre,
            creditos,
            especialidad,
            codigo,
            semestre,
            horas_teoricas,
            horas_practicas,
            estado, 
            created_at,
            updated_at
        FROM materias
        WHERE 
            nombre LIKE ?1 OR
            especialidad LIKE ?1 
        ORDER BY 
        CASE 
            WHEN nombre = ?2 THEN 0
            WHEN especialidad = ?2 THEN 1
            ELSE 2
        END,
        especialidad ASC
        "#,
    )
    .bind(&pattern)
    .bind(item)
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn obtener_todos_materia_repository(pool: &SqlitePool) -> Result<Vec<Materias>, DbError> {
    let result = sqlx::query_as::<Sqlite, Materias>(
        r#"
        SELECT 
            id, 
            nombre,
            creditos,
            especialidad,
            codigo,
            semestre,
            horas_teoricas,
            horas_practicas,
            estado, 
            created_at,
            updated_at
        FROM materias
        ORDER BY id
        "#,
    )
    .fetch_all(pool)
    .await
    .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(result)
}

pub async fn actualizar_materia_repository(
    pool: &SqlitePool,
    materia: &Materias,
    id: &str,
) -> Result<Materias, DbError> {
    sqlx::query(
        r#"
        UPDATE materias SET
            nombre = ?, 
            creditos = ?, 
            especialidad = ?, 
            codigo = ?, 
            semestre = ?,
            horas_teoricas = ?,
            horas_practicas = ?,
            estado = ?
        WHERE id = ?"#,
    )
    .bind(&materia.nombre)
    .bind(&materia.creditos)
    .bind(&materia.especialidad)
    .bind(&materia.codigo)
    .bind(&materia.semestre)
    .bind(&materia.horas_teoricas)
    .bind(&materia.horas_practicas)
    .bind(&materia.estado)
    .bind(id)
    .execute(pool)
    .await
    .map_err(|e| DbError::Query(e.to_string()))?;

    let materia_actualizada = sqlx::query_as::<_, Materias>("SELECT * FROM materias WHERE id = ?")
        .bind(id)
        .fetch_one(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    Ok(materia_actualizada)
}

pub async fn eliminar_materia_repository(pool: &SqlitePool, id: &str) -> Result<String, DbError> {
    let result = sqlx::query("DELETE FROM materias WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|e| DbError::Database(e.to_string()))?;

    if result.rows_affected() == 0 {
        return Err(DbError::Query("Materia no encontrada".into()));
    };

    Ok(format!("Materia eliminada exitosamente"))
}
