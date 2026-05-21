//use thiserror::Error;

#[derive(Debug, serde::Serialize)]
#[serde(tag = "Type", content = "message")]
pub enum DbError {
    Connection(String),
    InvalidPath,
    Migration(String),
    Query(String),
    Database(String),
    IsEmpty,
    Validation(String),
}

impl std::fmt::Display for DbError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            DbError::Connection(e) => write!(f, "Error de conexion: {}", e),
            DbError::InvalidPath => write!(f, "Rutas invalida"),
            DbError::Migration(e) => write!(f, "Error de migracion: {}", e),
            DbError::Query(e) => write!(f, "Error de consulta: {}", e),
            DbError::Database(e) => write!(f, "Error de base de datos: {}", e),
            DbError::IsEmpty => write!(f, "Error, Periodo no puede ir vacio"),
            DbError::Validation(e) => write!(f, "Error, debe ser mayor: {}", e),
        }
    }
}
