package dev.intelliops.laboratory;

import java.util.Map;

public final class Warehouse {
    private final Map<String, Integer> stock;

    public Warehouse(Map<String, Integer> stock) {
        this.stock = Map.copyOf(stock);
    }

    public int availableUnits() {
        return stock.values().stream().mapToInt(Integer::intValue).sum();
    }

    public boolean canFulfill(String sku, int requestedQuantity) {
        return stock.getOrDefault(sku, 0) >= requestedQuantity;
    }
}
