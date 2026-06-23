//! a body that is lent for as long as its request; compiled and run with sark 0.50.0

#[derive(sark::Decode)]
struct Note<'a> {
    title: &'a str,
}

#[sark::routes]
impl Site {
    #[post("/notes")]
    async fn note(note: Note<'_>) -> usize {
        sleep(MS).await;
        note.title.len()
    }
}
