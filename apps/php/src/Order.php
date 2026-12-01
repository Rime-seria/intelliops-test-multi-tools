<?php

declare(strict_types=1);

namespace Laboratory\Order;

final class Order
{
    /** @param list<float> $linePrices */
    public function __construct(private readonly array $linePrices)
    {
    }

    public function total(): float
    {
        return array_sum($this->linePrices);
    }
}
