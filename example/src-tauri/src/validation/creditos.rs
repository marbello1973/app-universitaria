use crate::error::DbError;

#[allow(dead_code)]
pub struct Creditos(i32);

#[allow(dead_code)]
impl Creditos {
    pub fn new(value: i32) -> Result<Self, DbError> {
        if value <= 0 || value > 20 {
            return Err(DbError::Validation(
                "Los creditos deben estar entre 1 y 20".to_string(),
            ));
        }
        Ok(Self(value))
    }
}
