//! the check that every handler repeats; compiled with sark 0.50.0

#[derive(sark::Decode)]
struct Order {
    quantity: u32,
}

#[sark::routes]
impl Site {
    #[post("/quote")]
    fn quote(&self, order: Order) -> sark::Result<u32> {
        if order.quantity < 1 || order.quantity > 100 {
            return Err(sark::error!(422, "invalid quantity"));
        }
        Ok(order.quantity * 250)
    }
}
