package dev.intelliops.laboratory;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;
import org.junit.jupiter.api.Test;

class WarehouseTest {
    @Test
    void countsAvailableUnits() {
        Warehouse warehouse = new Warehouse(Map.of("NOTEBOOK", 4, "PEN", 6));

        // Échec intentionnel : le total réel est 10.
        assertEquals(12, warehouse.availableUnits());
    }
}
