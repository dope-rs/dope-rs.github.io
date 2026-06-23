mod inputs;

use fiber::run;
use sark::http::Html;
use std::process;

#[derive(sqlite::Table)]
struct User {
    id: i64,
    name: String,
}

#[sqlite::queries]
impl User {
    fn list() -> Vec<User> {
        Self::select().order_by(|user| user.name).limit(50)
    }
}

#[derive(tent::Template)]
#[template(source = r#"
ul
  - for user in users
    li id=(user.id) (user.name)
"#)]
struct Page {
    users: Vec<User>,
}

#[derive(sark::Server)]
#[server(inputs = inputs::Inputs, policy = run::Public, h1 = inputs.bind)]
struct Site {
    #[resource(from = inputs.database)]
    db: sqlite::Database<User>,
}

#[sark::routes]
impl Site {
    #[get("/")]
    async fn page(&self) -> sark::Result<Html<Page>> {
        let users = User::list().run(self.db).await?;
        Ok(Html(Page { users }))
    }
}

fn main() -> impl process::Termination {
    Site::run(clap::Parser::parse())
}
