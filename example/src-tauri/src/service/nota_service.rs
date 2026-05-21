use crate::error::DbError;
use crate::modelos::entidades::Notas;
use crate::repository::nota_repository::{
    actualizar_nota_repository, crear_nota_repository, eliminar_nota_repository,
    obtener_nota_repository, obtener_notas_por_clase_repository,
    obtener_todos_nota_repository,
};
use sqlx::SqlitePool;
use uuid::Uuid;

pub async fn guardar_notas_batch_service(
    pool: &SqlitePool,
    notas: Vec<Notas>,
) -> Result<String, DbError> {
    if notas.is_empty() {
        return Err(DbError::Validation("No hay notas para guardar".into()));
    }

    let matricula_id = &notas[0].matricula_id;
    
    // Iniciar transacción
    let mut tx = pool.begin().await
        .map_err(|e| DbError::Database(format!("Error iniciando transacción: {}", e)))?;

    // 1. Eliminar notas previas
    sqlx::query("DELETE FROM notas WHERE matricula_id = ?")
        .bind(matricula_id)
        .execute(&mut *tx)
        .await
        .map_err(|e| DbError::Database(format!("Error limpiando notas previas: {}", e)))?;

    // 2. Insertar las nuevas notas
    for nota in notas {
        if nota.tipo_actividad.trim().is_empty() {
            return Err(DbError::Validation("El nombre de la actividad no puede estar vacío".into()));
        }
        if nota.valor_nota < 0.0 || nota.valor_nota > 10.0 {
            return Err(DbError::Validation(format!("Nota inválida ({}) para {}", nota.valor_nota, nota.tipo_actividad)));
        }
        if nota.porcentaje < 0.0 || nota.porcentaje > 100.0 {
            return Err(DbError::Validation(format!("Porcentaje inválido ({}) para {}", nota.porcentaje, nota.tipo_actividad)));
        }

        let nuevo_id = Uuid::new_v4().to_string();
        sqlx::query(
            r#"
            INSERT INTO notas (
                id, matricula_id, clase_id, tipo_actividad, 
                valor_nota, porcentaje, observaciones
            ) VALUES (?, ?, ?, ?, ?, ?, ?)"#
        )
        .bind(&nuevo_id)
        .bind(&nota.matricula_id)
        .bind(&nota.clase_id)
        .bind(&nota.tipo_actividad)
        .bind(nota.valor_nota)
        .bind(nota.porcentaje)
        .bind(&nota.observaciones)
        .execute(&mut *tx)
        .await
        .map_err(|e| DbError::Query(format!("Error insertando nota {}: {}", nota.tipo_actividad, e)))?;
    }

    tx.commit().await
        .map_err(|e| DbError::Database(format!("Error confirmando transacción: {}", e)))?;

    Ok("Notas guardadas correctamente".to_string())
}

pub async fn crear_nota_service(
    pool: &SqlitePool,
    mut nota: Notas,
) -> Result<Notas, DbError> {
    if nota.matricula_id.trim().is_empty() {
        return Err(DbError::Validation(
            "La matrícula es obligatoria".into(),
        ));
    }
    if nota.clase_id.trim().is_empty() {
        return Err(DbError::Validation(
            "La clase es obligatoria".into(),
        ));
    }
    if nota.tipo_actividad.trim().is_empty() {
        return Err(DbError::Validation(
            "El tipo de actividad es obligatorio".into(),
        ));
    }
    if nota.valor_nota < 0.0 || nota.valor_nota > 10.0 {
        return Err(DbError::Validation(
            "El valor de la nota debe estar entre 0 y 10".into(),
        ));
    }
    if nota.porcentaje < 0.0 || nota.porcentaje > 100.0 {
        return Err(DbError::Validation(
            "El porcentaje debe estar entre 0 y 100".into(),
        ));
    }

    nota.id = Uuid::new_v4().to_string();
    let result = crear_nota_repository(pool, &nota).await?;
    Ok(result)
}

pub async fn obtener_nota_service(
    pool: &SqlitePool,
    matricula_id: Option<String>,
    clase_id: Option<String>,
) -> Result<Vec<Notas>, DbError> {
    let result = match (matricula_id, clase_id) {
        (Some(mid), _) if !mid.is_empty() => {
            obtener_nota_repository(pool, &mid).await?
        }
        (_, Some(cid)) if !cid.is_empty() => {
            obtener_notas_por_clase_repository(pool, &cid).await?
        }
        _ => obtener_todos_nota_repository(pool).await?,
    };
    Ok(result)
}

pub async fn actualizar_nota_service(
    pool: &SqlitePool,
    nota: Notas,
    id: &str,
) -> Result<Notas, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de nota no puede estar vacío".into(),
        ));
    }
    if nota.matricula_id.trim().is_empty() {
        return Err(DbError::Validation(
            "La matrícula es obligatoria".into(),
        ));
    }
    if nota.clase_id.trim().is_empty() {
        return Err(DbError::Validation(
            "La clase es obligatoria".into(),
        ));
    }
    if nota.tipo_actividad.trim().is_empty() {
        return Err(DbError::Validation(
            "El tipo de actividad es obligatorio".into(),
        ));
    }
    if nota.valor_nota < 0.0 || nota.valor_nota > 10.0 {
        return Err(DbError::Validation(
            "El valor de la nota debe estar entre 0 y 10".into(),
        ));
    }
    if nota.porcentaje < 0.0 || nota.porcentaje > 100.0 {
        return Err(DbError::Validation(
            "El porcentaje debe estar entre 0 y 100".into(),
        ));
    }
    let result = actualizar_nota_repository(pool, &nota, id).await?;
    Ok(result)
}

pub async fn eliminar_nota_service(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de nota no puede estar vacío".into(),
        ));
    }
    let result = eliminar_nota_repository(pool, id).await?;
    Ok(result)
}
