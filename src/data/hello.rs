//! the shortest server; compiled and run with sark 0.50.0

use fiber::run;

#[derive(sark::Server)]
#[server(h1 = "127.0.0.1:8080")]
struct Hello;

#[sark::routes]
impl Hello {
    #[get("/:name")]
    fn hello(name: String) -> String {
        format!("Hello {name}")
    }
}

fn main() -> Result<(), run::Error> {
    Hello::run()
}
