<?php

namespace App\Services;

class SeatGeneratorService
{
    private const AIRCRAFT_LAYOUTS = [
        'ATR' => [
            'rows' => 18,
            'seats' => ['A', 'C', 'D', 'F'],
        ],
        'Airbus 320' => [
            'rows' => 32,
            'seats' => ['A', 'B', 'C', 'D', 'E', 'F'],
        ],
        'Boeing 737 Max' => [
            'rows' => 32,
            'seats' => ['A', 'B', 'C', 'D', 'E', 'F'],
        ],
    ];

    /**
     * Generate 3 unique random seats based on aircraft type.
     *
     * @param string $aircraftType
     * @return array
     * @throws \InvalidArgumentException
     */
    public function generateSeats(string $aircraftType): array
    {
        if (!isset(self::AIRCRAFT_LAYOUTS[$aircraftType])) {
            throw new \InvalidArgumentException("Invalid aircraft type: {$aircraftType}");
        }

        $layout = self::AIRCRAFT_LAYOUTS[$aircraftType];
        $rows = $layout['rows'];
        $seatLetters = $layout['seats'];

        $generatedSeats = [];

        while (count($generatedSeats) < 3) {
            $row = rand(1, $rows);
            $letter = $seatLetters[array_rand($seatLetters)];
            $seat = "{$row}{$letter}";

            if (!in_array($seat, $generatedSeats)) {
                $generatedSeats[] = $seat;
            }
        }

        return $generatedSeats;
    }
}
