<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CheckVoucherRequest;
use App\Http\Requests\GenerateVoucherRequest;
use App\Http\Resources\VoucherResource;
use App\Models\Voucher;
use App\Services\SeatGeneratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class VoucherController extends Controller
{
    private SeatGeneratorService $seatGeneratorService;

    public function __construct(SeatGeneratorService $seatGeneratorService)
    {
        $this->seatGeneratorService = $seatGeneratorService;
    }

    public function index(): AnonymousResourceCollection
    {
        $vouchers = Voucher::orderBy('created_at', 'desc')->get();
        return VoucherResource::collection($vouchers);
    }

    public function check(CheckVoucherRequest $request): JsonResponse
    {
        $exists = Voucher::where('flight_number', $request->flightNumber)
            ->where('flight_date', $request->date)
            ->exists();

        return response()->json(['exists' => $exists]);
    }

    /**
     * Return assigned seats for a given flight number, date, and aircraft type.
     */
    public function seats(): JsonResponse
    {
        $flightNumber = request()->query('flightNumber');
        $date = request()->query('date');
        $aircraftType = request()->query('aircraftType');

        $query = Voucher::query();

        if ($flightNumber) {
            $query->where('flight_number', $flightNumber);
        }
        if ($date) {
            $query->where('flight_date', $date);
        }
        if ($aircraftType) {
            $query->where('aircraft_type', $aircraftType);
        }

        $vouchers = $query->get();

        $assignedSeats = [];

        foreach ($vouchers as $voucher) {
            $assignedSeats[] = $voucher->seat1;
            $assignedSeats[] = $voucher->seat2;
            $assignedSeats[] = $voucher->seat3;
        }

        return response()->json([
            'assigned_seats' => $assignedSeats,
            'count' => count($vouchers),
        ]);
    }

    public function generate(GenerateVoucherRequest $request): JsonResponse|VoucherResource
    {
        // Double check existence to prevent race conditions
        $exists = Voucher::where('flight_number', $request->flightNumber)
            ->where('flight_date', $request->date)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Vouchers already exist for this flight and date.'
            ], 409); // Conflict
        }

        try {
            $seats = $this->seatGeneratorService->generateSeats($request->aircraft);

            $voucher = Voucher::create([
                'crew_name' => $request->name,
                'crew_id' => $request->id,
                'flight_number' => $request->flightNumber,
                'flight_date' => $request->date,
                'aircraft_type' => $request->aircraft,
                'seat1' => $seats[0],
                'seat2' => $seats[1],
                'seat3' => $seats[2],
            ]);

            return (new VoucherResource($voucher))->response()->setStatusCode(201);
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422); // Unprocessable Entity
        }
    }
}
