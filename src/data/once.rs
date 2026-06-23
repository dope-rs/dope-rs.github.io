//! the same question asked at the door; compiled and run with sark 0.50.0

use o3::proof::range;

#[derive(sark::Decode)]
struct Order {
    quantity: range::U32<1, 100>,
}

#[sark::routes]
impl Site {
    #[post("/quote")]
    fn quote(&self, order: Order) -> u32 {
        order.quantity.get() * 250
    }
}
