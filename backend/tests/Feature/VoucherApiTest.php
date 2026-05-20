<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VoucherApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_generate_voucher_successfully(): void
    {
        $response = $this->postJson('/api/generate', [
            'name' => 'Sarah',
            'id' => '98123',
            'flightNumber' => 'ID102',
            'date' => '2025-07-12',
            'aircraft' => 'Airbus 320'
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'success',
                'seats' => [0, 1, 2],
                'flight_number',
                'flight_date',
                'aircraft_type',
            ]);
            
        $this->assertDatabaseHas('vouchers', [
            'flight_number' => 'ID102',
            'flight_date' => '2025-07-12'
        ]);
    }

    public function test_cannot_generate_duplicate_voucher(): void
    {
        // First request should succeed
        $this->postJson('/api/generate', [
            'name' => 'Sarah',
            'id' => '98123',
            'flightNumber' => 'ID102',
            'date' => '2025-07-12',
            'aircraft' => 'Airbus 320'
        ]);

        // Second request for same flight and date should fail
        $response = $this->postJson('/api/generate', [
            'name' => 'John',
            'id' => '99999',
            'flightNumber' => 'ID102',
            'date' => '2025-07-12',
            'aircraft' => 'ATR'
        ]);

        $response->assertStatus(409)
            ->assertJson([
                'success' => false,
                'message' => 'Vouchers already exist for this flight and date.'
            ]);
    }
    
    public function test_check_endpoint_returns_exists_correctly(): void
    {
        $this->postJson('/api/check', [
            'flightNumber' => 'GA999',
            'date' => '2025-08-01'
        ])->assertStatus(200)->assertJson(['exists' => false]);
        
        // Generate voucher
        $this->postJson('/api/generate', [
            'name' => 'Bob',
            'id' => '12345',
            'flightNumber' => 'GA999',
            'date' => '2025-08-01',
            'aircraft' => 'Boeing 737 Max'
        ]);
        
        // Check again
        $this->postJson('/api/check', [
            'flightNumber' => 'GA999',
            'date' => '2025-08-01'
        ])->assertStatus(200)->assertJson(['exists' => true]);
    }

    public function test_vouchers_list_endpoint(): void
    {
        // Generate a voucher first
        $this->postJson('/api/generate', [
            'name' => 'Alice',
            'id' => '11111',
            'flightNumber' => 'GA100',
            'date' => '2025-09-01',
            'aircraft' => 'ATR'
        ]);

        $response = $this->getJson('/api/vouchers');

        $response->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonStructure([
                ['id', 'crew_name', 'crew_id', 'flight_number', 'flight_date', 'aircraft_type', 'seats', 'created_at']
            ]);
    }
}
