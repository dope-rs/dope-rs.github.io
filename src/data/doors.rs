//! the same routes for every HTTP; compiled with sark 0.50.0, asked over HTTP/1.1 and HTTP/2

use fiber::run;
use std::path::PathBuf;

struct Inputs {
    cert: PathBuf,
    key: PathBuf,
}

#[derive(sark::Server)]
#[server(
    inputs = Inputs,
    https = "0.0.0.0:443",
    h3 = "0.0.0.0:443",
    tls = dope_tls::Rustls,
    cert = inputs.cert,
    key = inputs.key,
)]
struct Site;

#[sark::routes]
impl Site {
    #[get("/")]
    const HOME: &str = "hello";
}

fn main() -> Result<(), run::Error> {
    Site::run(Inputs { cert: "c.pem".into(), key: "k.pem".into() })
}
