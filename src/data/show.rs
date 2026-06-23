//! the typed query of the page in a server that compiles; `cycles/cartel` measures the same query

use fiber::run;
use std::{net, process, rc, time};

const MS: time::Duration = time::Duration::from_millis(1);

#[derive(clap::Parser)]
struct Inputs {
    #[arg(long, default_value = "127.0.0.1:8080")]
    bind: net::SocketAddr,
    #[arg(long)]
    database: sqlite::Config,
}

#[derive(sark::Server)]
#[server(inputs = Inputs, policy = run::Public, h1 = inputs.bind)]
struct Users {
    #[resource(from = inputs.database)]
    db: sqlite::Database<User>,
}

#[derive(sqlite::Table, sark::Encode)]
struct User {
    id: i64,
    name: String,
    email: String,
}

#[sqlite::queries]
impl User {
    fn find(id: i64) -> User {
        Self::select().filter(|user| user.id == id)
    }
}

#[sark::routes]
impl Users {
    #[get("/users/:id")]
    async fn show(&self, id: i64) -> sark::Result<User> {
        Ok(User::find(id).run(self.db).await?)
    }

    /// an `Rc` that lives across an `.await`
    #[get("/held")]
    async fn held(&self) -> u64 {
        let held = rc::Rc::new(7);
        fiber::time::sleep(MS).await;
        *held
    }
}

fn main() -> impl process::Termination {
    Users::run(clap::Parser::parse())
}
