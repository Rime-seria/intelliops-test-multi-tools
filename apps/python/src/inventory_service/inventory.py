from dataclasses import dataclass
import json


@dataclass(frozen=True)
class Product:
    sku: str
    quantity: int


class Inventory:
    def __init__(self, products: list[Product]) -> None:
        self.products = products

    def available_units(self) -> int:
        return sum(product.quantity for product in self.products)

    def low_stock_skus(self, threshold: int = 3) -> list[str]:
        return [
            product.sku
            for product in self.products
            if product.quantity <= threshold
        ]
