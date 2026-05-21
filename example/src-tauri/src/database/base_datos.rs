use crate::error::DbError;
use sqlx::{
    sqlite::{SqliteConnectOptions, SqliteJournalMode, SqlitePoolOptions},
    SqlitePool,
};
use std::str::FromStr;

pub async fn init_db(db_path: &str) -> Result<SqlitePool, DbError> {
    let database_url = SqliteConnectOptions::from_str(db_path)
        .map_err(|_| DbError::InvalidPath)?
        .create_if_missing(true)
        .journal_mode(SqliteJournalMode::Wal)
        .foreign_keys(true);

    println!("database_url: {:?}, db_path: {:?}", database_url, db_path);

    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect_with(database_url)
        .await
        .map_err(|e| DbError::Connection(e.to_string()))?;

    sqlx::migrate!("./migrations")
        .run(&pool)
        .await
        .map_err(|e| DbError::Migration(e.to_string()))?;

    Ok(pool)
}
