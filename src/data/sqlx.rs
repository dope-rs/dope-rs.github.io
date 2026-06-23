//! SQLite over the pool: the query that the page shows

use crate::counter::{Counter, QUERIES, WARM, batches, key};
use sqlx::SqlitePool;
use std::hint::black_box;

#[derive(sqlx::FromRow)]
struct User {
    id: i64,
    name: String,
    email: String,
}

async fn show(
    pool: &SqlitePool,
    id: i64,
) -> sqlx::Result<User> {
    sqlx::query_as(
        "SELECT id, name, email FROM users WHERE id = ?1",
    )
    .bind(id)
    .fetch_one(pool)
    .await
}

pub(crate) async fn run(
    counter: &mut Counter,
    pool: sqlx::SqlitePool,
) -> Result<(), sqlx::Error> {
    for batch in 0..(WARM + batches()) as u64 {
        counter.begin();
        for at in 0..QUERIES {
            let id = key(batch * QUERIES + at);
            let user = show(&pool, id).await?;
            assert_eq!(black_box(user).id, id);
        }
        counter.end();
    }
    eprintln!("connections: {}", pool.size());
    Ok(())
}
