use crate::error::DbError;
use crate::modelos::entidades::{Matriculas, MatriculaDetallada};
use crate::repository::matricula_repository::{
    crear_matricula_repository, eliminar_matricula_repository,
    obtener_matricula_repository, obtener_matriculas_por_clase_repository,
    obtener_todos_matricula_repository, actualizar_matricula_repository,
    obtener_matriculas_detalladas_repository, existe_matricula_repository,
};
use sqlx::SqlitePool;
use uuid::Uuid;

pub async fn obtener_matriculas_detalladas_service(
    pool: &SqlitePool,
) -> Result<Vec<MatriculaDetallada>, DbError> {
    let result = obtener_matriculas_detalladas_repository(pool).await?;
    Ok(result)
}

pub async fn crear_matricula_service(
    pool: &SqlitePool,
    mut matricula: Matriculas,
) -> Result<Matriculas, DbError> {
    if matricula.estudiante_id.trim().is_empty() {
        return Err(DbError::Validation(
            "El estudiante es obligatorio".into(),
        ));
    }
    if matricula.clase_id.trim().is_empty() {
        return Err(DbError::Validation(
            "La clase es obligatoria".into(),
        ));
    }

    // VERIFICACIÓN ELEGANTE
    if existe_matricula_repository(pool, &matricula.estudiante_id, &matricula.clase_id).await? {
        return Err(DbError::Validation(
            "Este estudiante ya se encuentra matriculado en esta clase.".into()
        ));
    }

    matricula.id = Uuid::new_v4().to_string();
    let result = crear_matricula_repository(pool, &matricula).await?;
    Ok(result)
}

pub async fn obtener_matricula_service(
    pool: &SqlitePool,
    estudiante_id: Option<String>,
    clase_id: Option<String>,
) -> Result<Vec<Matriculas>, DbError> {
    let result = match (estudiante_id, clase_id) {
        (Some(sid), _) if !sid.is_empty() => {
            obtener_matricula_repository(pool, &sid).await?
        }
        (_, Some(cid)) if !cid.is_empty() => {
            obtener_matriculas_por_clase_repository(pool, &cid).await?
        }
        _ => obtener_todos_matricula_repository(pool).await?,
    };
    Ok(result)
}

pub async fn eliminar_matricula_service(
    pool: &SqlitePool,
    id: &str,
) -> Result<String, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de matrícula no puede estar vacío".into(),
        ));
    }
    let result = eliminar_matricula_repository(pool, id).await?;
    Ok(result)
}

pub async fn actualizar_matricula_service(
    pool: &SqlitePool,
    matricula: Matriculas,
    id: &str,
) -> Result<Matriculas, DbError> {
    if id.trim().is_empty() {
        return Err(DbError::Validation(
            "ID de matrícula no puede estar vacío".into(),
        ));
    }
    if matricula.estudiante_id.trim().is_empty() {
        return Err(DbError::Validation(
            "El estudiante es obligatorio".into(),
        ));
    }
    if matricula.clase_id.trim().is_empty() {
        return Err(DbError::Validation(
            "La clase es obligatoria".into(),
        ));
    }
    let result = actualizar_matricula_repository(pool, &matricula, id).await?;
    Ok(result)
}
