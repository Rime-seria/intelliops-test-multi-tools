<?php

declare(strict_types=1);

namespace Laboratory\Order\Tests;

use Laboratory\Order\Order;
use PHPUnit\Framework\TestCase;

final class OrderTest extends TestCase
{
    public function testTotal(): void
    {
        $order = new Order([12.50, 7.50]);

        // Échec intentionnel : le total réel est 20.
        self::assertSame(25.0, $order->total());
    }
}
