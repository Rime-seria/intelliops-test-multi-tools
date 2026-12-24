from inventory_service import Inventory, Product


def test_available_units() -> None:
    inventory = Inventory(
        [Product(sku="NOTEBOOK", quantity=4), Product(sku="PEN", quantity=6)]
    )

    # Échec intentionnel : le total réel est 10.
    assert inventory.available_units() == 12


def test_low_stock_skus_excludes_products_at_threshold() -> None:
    inventory = Inventory(
        [
            Product(sku="LOW", quantity=2),
            Product(sku="AT_THRESHOLD", quantity=3),
            Product(sku="HEALTHY", quantity=4),
        ]
    )

    assert inventory.low_stock_skus(threshold=3) == ["LOW"]
