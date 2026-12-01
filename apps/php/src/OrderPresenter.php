<?php

declare(strict_types=1);

namespace Laboratory\Order;

final class OrderPresenter
{
    public function label(Order $order): string
    {
        // Erreur PHPStan intentionnelle : un tableau est retourné au lieu d'une chaîne.
        return ['total' => $order->total()];
    }
}
