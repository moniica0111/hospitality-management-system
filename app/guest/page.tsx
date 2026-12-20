
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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

interface Booking {
  id: number;
  check_in: string;
  check_out: string;
  total_amount: number;
  booking_status: string;
  rooms?: {
    room_number: string;
    name: string;
    price: number;
  } | null;
}

export default function GuestDashboard() {
  const router = useRouter();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [roomsResponse, bookingsResponse] = await Promise.all([
          fetch("/api/rooms"),
          fetch("/api/bookings"),
        ]);

        const roomsData = await roomsResponse.json();
        const bookingsData = await bookingsResponse.json();

        if (!roomsResponse.ok) {
          throw new Error(roomsData.error || "Unable to load rooms.");
        }

        if (!bookingsResponse.ok) {
          throw new Error(bookingsData.error || "Unable to load bookings.");
        }

        setRooms(Array.isArray(roomsData) ? roomsData : []);
        setBookings(
          Array.isArray(bookingsData) ? bookingsData : []
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    router.replace("/guest/login");
    router.refresh();
  }

  const activeBookings = bookings.filter(
    (booking) => booking.booking_status === "confirmed"
  );

  return (
    <main className="min-h-screen bg-[#F5F6F8] text-[#172B3A]">
      <nav className="bg-[#183B56] text-white px-6 md:px-12 py-5 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">GrandStay</h1>
          <p className="text-xs text-gray-300">Guest Portal</p>
        </div>

        <div className="flex gap-5 items-center">
          <button
            onClick={() =>
              document.getElementById("rooms")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="hidden sm:block hover:text-teal-300"
          >
            Rooms
          </button>

          <button
            onClick={() =>
              document.getElementById("bookings")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="hidden sm:block hover:text-teal-300"
          >
            My Bookings
          </button>

          <button
            onClick={handleLogout}
            className="bg-white text-[#183B56] px-4 py-2 rounded-lg font-semibold hover:bg-gray-200"
          >
            Logout
          </button>
        </div>
      </nav>

      <section className="bg-[#183B56] text-white px-6 md:px-12 py-14">
        <p className="text-teal-300 font-semibold mb-3">
          WELCOME TO GRANDSTAY
        </p>

        <h2 className="text-3xl md:text-5xl font-bold mb-4">
          Your comfort, our priority.
        </h2>

        <p className="text-gray-300 max-w-xl">
          Explore our rooms, find your perfect stay and manage your
          reservations from one place.
        </p>

        <button
          onClick={() =>
            document.getElementById("rooms")?.scrollIntoView({
              behavior: "smooth",
            })
          }
          className="mt-7 bg-[#168A89] px-6 py-3 rounded-lg font-semibold hover:bg-teal-600"
        >
          Explore Rooms
        </button>
      </section>

      <section className="px-6 md:px-12 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm">Available Rooms</p>
            <h3 className="text-3xl font-bold mt-2">
              {rooms.filter((room) => room.status === "available").length}
            </h3>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm">Confirmed Bookings</p>
            <h3 className="text-3xl font-bold mt-2">
              {activeBookings.length}
            </h3>
          </div>
        </div>
      </section>

      <section id="rooms" className="px-6 md:px-12 py-8">
        <div className="mb-7">
          <p className="text-[#168A89] font-semibold text-sm">
            DISCOVER YOUR STAY
          </p>
          <h2 className="text-3xl font-bold mt-2">Our Rooms</h2>
          <p className="text-gray-500 mt-2">
            Choose a room that suits your stay.
          </p>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading rooms...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : rooms.filter((room) => room.status === "available").length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center">
            <h3 className="text-xl font-semibold">No rooms available yet</h3>
            <p className="text-gray-500 mt-2">
              Please check again later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {rooms
              .filter((room) => room.status === "available")
              .map((room) => (
                <div
                  key={room.id}
                  className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100"
                >
                  {room.image_url ? (
                    <img
                      src={room.image_url}
                      alt={room.name}
                      className="w-full h-52 object-cover"
                    />
                  ) : (
                    <div className="w-full h-52 bg-[#DCE7EC] flex items-center justify-center text-[#183B56] text-lg font-semibold">
                      GrandStay Room
                    </div>
                  )}

                  <div className="p-6">
                    <p className="text-sm text-[#168A89] font-semibold">
                      {room.room_types?.type_name || "Guest Room"}
                    </p>

                    <h3 className="text-xl font-bold mt-2">
                      {room.name}
                    </h3>

                    <p className="text-gray-500 text-sm mt-2">
                      Room No: {room.room_number}
                    </p>

                    <p className="text-gray-500 text-sm mt-2">
                      Capacity: {room.capacity} guests
                    </p>

                    <p className="text-gray-600 text-sm mt-3 min-h-10">
                      {room.description || "Comfortable room for your stay."}
                    </p>

                    <div className="flex justify-between items-center mt-5">
                      <div>
                        <span className="text-xl font-bold">
                          ₹{Number(room.price).toLocaleString("en-IN")}
                        </span>
                        <span className="text-gray-500 text-sm"> / night</span>
                      </div>

                      <button
                        onClick={() =>
                          router.push(`/guest/book/${room.id}`)
                        }
                        className="bg-[#168A89] text-white px-4 py-2 rounded-lg font-semibold hover:bg-teal-700"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>

      <section id="bookings" className="px-6 md:px-12 py-12">
        <h2 className="text-3xl font-bold mb-6">My Bookings</h2>

        {loading ? (
          <p className="text-gray-500">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-gray-500">
              You haven't made any bookings yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-[#183B56] text-white">
                <tr>
                  <th className="p-4">Room</th>
                  <th className="p-4">Check-in</th>
                  <th className="p-4">Check-out</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-b">
                    <td className="p-4">
                      {booking.rooms?.name || "Room"}
                    </td>
                    <td className="p-4">{booking.check_in}</td>
                    <td className="p-4">{booking.check_out}</td>
                    <td className="p-4">
                      ₹{Number(booking.total_amount).toLocaleString("en-IN")}
                    </td>
                    <td className="p-4">
                      <span
                        className={
                          booking.booking_status === "confirmed"
                            ? "text-green-700 font-semibold"
                            : "text-red-600 font-semibold"
                        }
                      >
                        {booking.booking_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="bg-[#183B56] text-gray-300 text-center px-6 py-6">
        © © GrandStay. All rights reserved.
      </footer>
    </main>
  );
}
