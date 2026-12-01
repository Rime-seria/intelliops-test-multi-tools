from inventory_service import Inventory, Product


def test_available_units() -> None:
    inventory = Inventory(
        [Product(sku="NOTEBOOK", quantity=4), Product(sku="PEN", quantity=6)]
    )

    # Échec intentionnel : le total réel est 10.
    assert inventory.available_units() == 12
