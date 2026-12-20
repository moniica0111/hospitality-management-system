
"use client";

import { useEffect, useState } from "react";

type Room = {
  id: number;
  room_number: string;
  name: string;
  price: number;
  capacity: number;
  description: string | null;
  image_url: string | null;
  status: string;
  room_types: {
    type_name: string;
  } | null;
};

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRooms() {
      try {
        const response = await fetch("/api/rooms");
        const data = await response.json();

        if (response.ok) {
          setRooms(data);
        }
      } catch (error) {
        console.error("Unable to fetch rooms:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchRooms();
  }, []);

  return (
    <main className="min-h-screen bg-[#F5F6F8] text-[#172B3A]">

      {/* Navigation */}
      <nav className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-[#183B56]">
          GrandStay
        </h1>

        <div className="flex items-center gap-6">
          <a href="#home" className="hover:text-[#168A89]">Home</a>
          <a href="#rooms" className="hover:text-[#168A89]">Rooms</a>
          <a href="#about" className="hover:text-[#168A89]">About</a>

          <a
            href="/guest/login"
            className="rounded-lg bg-[#183B56] px-5 py-2 text-white"
          >
            Login
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="home"
        className="flex min-h-[420px] flex-col items-center justify-center bg-[#183B56] px-6 text-center text-white"
      >
        <p className="mb-4 text-sm uppercase tracking-[4px] text-teal-300">
          Welcome to GrandStay
        </p>

        <h2 className="max-w-3xl text-4xl font-bold md:text-5xl">
          Comfort, Luxury and Hospitality
        </h2>

        <p className="mt-5 max-w-xl text-gray-200">
          Find your perfect stay and experience exceptional hospitality.
        </p>

        <a
          href="#rooms"
          className="mt-8 rounded-lg bg-[#168A89] px-8 py-3 font-semibold text-white hover:bg-teal-700"
        >
          Explore Rooms
        </a>
      </section>

      {/* Rooms Section */}
      <section id="rooms" className="mx-auto max-w-7xl px-8 py-16">
        <div className="mb-10">
          <p className="font-semibold text-[#168A89]">OUR ACCOMMODATION</p>
          <h2 className="mt-2 text-3xl font-bold text-[#183B56]">
            Explore Our Rooms
          </h2>
          <p className="mt-3 text-gray-600">
            Choose a room that suits your comfort and budget.
          </p>
        </div>

        {loading ? (
          <p className="text-gray-600">Loading rooms...</p>
        ) : rooms.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-semibold">No rooms available yet</h3>
            <p className="mt-2 text-gray-500">
              Please check back once rooms have been added.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.filter(room => room.status === "available").map(room => (
              <div
                key={room.id}
                className="overflow-hidden rounded-xl bg-white shadow-md"
              >
                {room.image_url ? (
                  <img
                    src={room.image_url}
                    alt={room.name}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-gray-200 text-gray-500">
                    Room Image
                  </div>
                )}

                <div className="p-6">
                  <p className="text-sm font-semibold text-[#168A89]">
                    {room.room_types?.type_name ?? "Hotel Room"}
                  </p>

                  <h3 className="mt-2 text-xl font-bold">
                    {room.name}
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    {room.description}
                  </p>

                  <p className="mt-3 text-sm text-gray-600">
                    Capacity: {room.capacity} guests
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <p className="text-lg font-bold text-[#183B56]">
                      ₹{Number(room.price).toLocaleString("en-IN")}
                      <span className="text-sm font-normal text-gray-500">
                        {" "}/ night
                      </span>
                    </p>

                    <button
                      onClick={() =>
                        window.location.href = `/guest/book/${room.id}`
                      }
                      className="rounded-lg bg-[#168A89] px-4 py-2 text-white hover:bg-teal-700"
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

      {/* About Section */}
      <section id="about" className="bg-white px-8 py-16 text-center">
        <h2 className="text-3xl font-bold text-[#183B56]">
          Experience GrandStay
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-gray-600">
          We provide comfortable accommodation and quality hospitality
          to make every guest's stay memorable.
        </p>
      </section>

      {/* Footer */}
      <footer className="bg-[#183B56] px-8 py-6 text-center text-white">
        © 2026 GrandStay. All rights reserved.
      </footer>

    </main>
  );
}
