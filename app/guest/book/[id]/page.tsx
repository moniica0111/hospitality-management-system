
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Suspense } from "react";

interface Room {
  id: number;
  room_number: string;
  name: string;
  price: number;
  capacity: number;
  description: string | null;
  image_url: string | null;
  status: string;
  room_types?: {
    type_name: string;
  } | null;
}

function BookingPageContent() {
   const router = useRouter();
  const params = useParams<{ id: string }>();

  const roomId = params.id;

  const [room, setRoom] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    async function fetchRoom() {
      try {
        const response = await fetch("/api/rooms");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load room.");
        }

        const selectedRoom = data.find(
          (item: Room) => String(item.id) === roomId
        );

        if (!selectedRoom) {
          throw new Error("Room not found.");
        }

        setRoom(selectedRoom);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load room."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchRoom();
  }, [roomId]);

  function calculateNights() {
    if (!checkIn || !checkOut) return 0;

    const start = new Date(checkIn);
    const end = new Date(checkOut);

    return Math.max(
      0,
      Math.ceil((end.getTime() - start.getTime()) / 86400000)
    );
  }

  const nights = calculateNights();
  const totalAmount = nights * Number(room?.price || 0);

  async function handleBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!room) return;

    if (!checkIn || !checkOut) {
      setError("Please select your check-in and check-out dates.");
      return;
    }

    if (checkIn < today) {
      setError("Check-in date cannot be in the past.");
      return;
    }

    if (checkOut <= checkIn) {
      setError("Check-out must be after check-in.");
      return;
    }

    if (adults + children > room.capacity) {
      setError(`This room can accommodate only ${room.capacity} guests.`);
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          room_id: room.id,
          check_in: checkIn,
          check_out: checkOut,
          adults,
          children,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Booking failed.");
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to complete booking."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6F8] text-[#172B3A]">
        Loading room details...
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F6F8] p-6">
        <h2 className="text-2xl font-bold text-[#183B56]">
          Room unavailable
        </h2>
        <p className="text-gray-500 mt-2">{error}</p>
        <button
          onClick={() => router.push("/guest")}
          className="mt-5 bg-[#168A89] text-white px-5 py-3 rounded-lg"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }


  if (success) {
    return (
      <main className="min-h-screen bg-[#F5F6F8] flex items-center justify-center p-6">
        <div className="bg-white text-[#172B3A] rounded-2xl shadow-lg p-8 max-w-lg w-full">

          <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-3xl mx-auto">
            ✓
          </div>

          <h1 className="text-3xl font-bold text-[#183B56] mt-5 text-center">
            Booking Confirmed!
          </h1>

          <p className="text-gray-600 mt-3 text-center">
            Your room has been successfully booked.
            We look forward to welcoming you to GrandStay.
          </p>

          <div className="bg-[#F0F5F7] border border-gray-200 rounded-xl p-6 mt-7 space-y-4">

            <h2 className="text-lg font-bold text-[#183B56] border-b border-gray-300 pb-3">
              Reservation Details
            </h2>

            <div className="flex justify-between gap-3">
              <span className="text-gray-600">Room Type</span>
              <strong className="text-[#172B3A] text-right">
                {room.room_types?.type_name || "Guest Room"}
              </strong>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-600">Room Name</span>
              <strong className="text-[#172B3A] text-right">
                {room.name}
              </strong>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-600">Room Number</span>
              <strong className="text-[#172B3A]">
                {room.room_number}
              </strong>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-600">Check-in Date</span>
              <strong className="text-[#172B3A]">
                {checkIn}
              </strong>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-600">Check-out Date</span>
              <strong className="text-[#172B3A]">
                {checkOut}
              </strong>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-600">Adults</span>
              <strong className="text-[#172B3A]">{adults}</strong>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-600">Children</span>
              <strong className="text-[#172B3A]">{children}</strong>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-600">Number of Nights</span>
              <strong className="text-[#172B3A]">{nights}</strong>
            </div>

            <div className="border-t border-gray-300 pt-4 flex justify-between gap-3">
              <span className="font-bold text-[#183B56]">Total Amount</span>
              <strong className="text-xl text-[#168A89]">
                ₹{totalAmount.toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="bg-green-100 text-green-800 rounded-lg p-3 text-center font-bold">
              Booking Status: Confirmed
            </div>

          </div>

          <button
            onClick={() => router.push("/guest")}
            className="w-full mt-6 bg-[#168A89] text-white py-3 rounded-lg font-semibold hover:bg-[#117170] transition"
          >
            Go to My Dashboard
          </button>

        </div>
      </main>
    );
  }


  return (
    <main className="min-h-screen bg-[#F5F6F8] text-[#172B3A]">
      <nav className="bg-[#183B56] text-white px-6 md:px-12 py-5 flex justify-between items-center">
        <h1 className="text-2xl font-bold">GrandStay</h1>

        <button
          onClick={() => router.push("/guest")}
          className="text-white hover:text-teal-300"
        >
          Back to Dashboard
        </button>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <p className="text-[#168A89] font-semibold text-sm">
          RESERVATION
        </p>

        <h2 className="text-3xl md:text-4xl font-bold mt-2">
          Book Your Stay
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mt-9">
          <section className="bg-white rounded-2xl overflow-hidden shadow-sm">
            {room.image_url ? (
              <img
                src={room.image_url}
                alt={room.name}
                className="w-full h-64 object-cover"
              />
            ) : (
              <div className="w-full h-64 bg-[#DCE7EC] flex items-center justify-center text-[#183B56] font-semibold">
                GrandStay Room
              </div>
            )}

            <div className="p-7">
              <p className="text-[#168A89] font-semibold">
                {room.room_types?.type_name || "Guest Room"}
              </p>

              <h3 className="text-2xl font-bold mt-2">{room.name}</h3>

              <p className="text-gray-500 mt-2">
                Room Number: {room.room_number}
              </p>

              <p className="text-gray-500 mt-2">
                Maximum Capacity: {room.capacity} guests
              </p>

              <p className="text-gray-600 mt-4">
                {room.description || "Enjoy a comfortable stay at GrandStay."}
              </p>

              <div className="border-t mt-6 pt-5">
                <span className="text-2xl font-bold">
                  ₹{Number(room.price).toLocaleString("en-IN")}
                </span>
                <span className="text-gray-500"> / night</span>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl shadow-sm p-7">
            <h3 className="text-2xl font-bold mb-6">
              Reservation Details
            </h3>

            <form onSubmit={handleBooking} className="space-y-5">
              <div>
                <label className="block font-semibold mb-2">
                  Check-in Date
                </label>
                <input
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-[#172B3A]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-2">
                  Check-out Date
                </label>
                <input
                  type="date"
                  min={checkIn || today}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-[#172B3A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-2">
                    Adults
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={room.capacity}
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-2">
                    Children
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={room.capacity}
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3"
                  />
                </div>
              </div>

              {nights > 0 && (
                <div className="bg-[#F5F6F8] rounded-xl p-5 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price per night</span>
                    <span>₹{Number(room.price).toLocaleString("en-IN")}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Number of nights</span>
                    <span>{nights}</span>
                  </div>

                  <div className="border-t pt-3 flex justify-between font-bold text-lg">
                    <span>Total Amount</span>
                    <span>
                      ₹{totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              )}

              {error && (
                <p className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || room.status !== "available"}
                className="w-full bg-[#168A89] text-white py-3 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50"
              >
                {submitting ? "Processing..." : "Confirm Booking"}
              </button>

              <p className="text-xs text-gray-500 text-center">
                No online payment is required for this booking.
              </p>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Loading booking page...
        </div>
      }
    >
      <BookingPageContent />
    </Suspense>
  );
}