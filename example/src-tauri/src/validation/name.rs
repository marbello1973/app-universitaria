use crate::error::DbError;

#[derive(Debug, Clone)]
pub struct Name {
    #[allow(dead_code)]
    pub value: String,
}

impl Name {
    pub fn new(value: &str) -> Result<Self, DbError> {
        let value_trim = value.trim();
        if value_trim.is_empty() {
            return Err(DbError::IsEmpty);
        }
        if value_trim.len() < 6 {
            return Err(DbError::Validation(
                "El nombre del periodo es muy corto".to_string(),
            ));
        }
        Ok(Self {
            value: value_trim.to_string(),
        })
    }
}
