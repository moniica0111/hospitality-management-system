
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

const fallbackImage =
  "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=900&q=85";

function BrandLogo() {
  return (
    <a href="#home" className="flex items-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#168A89] text-white shadow-lg">
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="h-9 w-9"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 31V20h34v11" />
          <path d="M7 31h34v7H7z" />
          <path d="M13 20v-5a5 5 0 0 1 10 0v5" />
          <path d="M25 20v-3a5 5 0 0 1 10 0v3" />
          <path d="M4 38v4M44 38v4" />
        </svg>
      </div>

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#183B56]">
          GrandStay
        </h1>
        <p className="text-[10px] font-medium tracking-[2px] text-gray-500">
          STAY BETTER. FEEL AT HOME.
        </p>
      </div>
    </a>
  );
}

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRooms() {
      try {
        const response = await fetch("/api/rooms");
        const data = await response.json();

        if (response.ok && Array.isArray(data)) {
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

  const availableRooms = rooms.filter(
    (room) => room.status === "available"
  );

  const features = [
    {
      icon: "✦",
      title: "Luxury Stays",
      subtitle: "Premium comfort",
    },
    {
      icon: "✓",
      title: "Trusted Service",
      subtitle: "Your safety, our priority",
    },
    {
      icon: "◉",
      title: "24/7 Support",
      subtitle: "Always here to help",
    },
    {
      icon: "★",
      title: "Memorable Experience",
      subtitle: "Stay. Relax. Enjoy.",
    },
  ];

  return (
    <main
      id="home"
      className="min-h-screen overflow-hidden bg-[#F7F8F6] text-[#183B56]"
    >
      {/* Navigation */}
      <header className="absolute left-0 top-0 z-20 w-full px-4 pt-4 md:px-8">
        <nav className="mx-auto flex max-w-[1500px] items-center justify-between rounded-2xl border border-white/50 bg-white/90 px-5 py-3 shadow-lg backdrop-blur-xl md:px-8">
          <BrandLogo />

          <div className="flex items-center gap-3 md:gap-8">
            <a
              href="#home"
              className="hidden text-sm font-semibold transition hover:text-[#168A89] sm:block"
            >
              Home
            </a>

            <a
              href="#rooms"
              className="text-sm font-semibold transition hover:text-[#168A89]"
            >
              Rooms
            </a>

            <a
              href="#about"
              className="hidden text-sm font-semibold transition hover:text-[#168A89] sm:block"
            >
              About
            </a>

            <a
              href="/guest/login"
              className="rounded-xl bg-[#183B56] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#168A89]"
            >
              Login
            </a>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-[570px] items-center bg-[#092D40] pt-24 md:min-h-[650px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url("https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=2000&q=90")`,
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#082C40] via-[#082C40]/85 to-[#082C40]/10" />

        <div className="relative z-10 mx-auto w-full max-w-[1500px] px-6 pb-28 pt-16 md:px-16">
          <div className="max-w-2xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[5px] text-teal-300 md:text-sm">
              Welcome to GrandStay
            </p>

            <h2 className="text-5xl font-extrabold leading-[1.12] text-white md:text-7xl">
              Your comfort,
              <br />
              our <span className="italic text-teal-300">priority.</span>
            </h2>

            <p className="mt-6 max-w-lg text-base leading-7 text-white/80 md:text-lg">
              Explore our rooms, find your perfect stay and manage
              your reservations from one place.
            </p>

            <a
              href="#rooms"
              className="mt-8 inline-flex items-center gap-4 rounded-full bg-[#168A89] px-8 py-4 text-sm font-bold text-white shadow-xl transition hover:-translate-y-1 hover:bg-[#117574]"
            >
              Explore Rooms
              <span className="text-xl">→</span>
            </a>
          </div>
        </div>

        {/* Floating Statistics */}
        <div className="absolute bottom-0 left-1/2 z-10 w-[92%] max-w-5xl -translate-x-1/2 translate-y-1/2 rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl md:p-7">
          <div className="grid grid-cols-2 items-center gap-5 md:grid-cols-3">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-2xl text-[#168A89]">
                🛏
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500">
                  Available Rooms
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#183B56]">
                  {loading ? "..." : availableRooms.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 border-l border-gray-200 pl-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-2xl text-[#168A89]">
                ♧
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500">
                  Guest Experience
                </p>
                <p className="mt-1 text-lg font-extrabold text-[#183B56]">
                  Premium
                </p>
              </div>
            </div>

            <a
              href="#rooms"
              className="col-span-2 hidden rounded-xl bg-[#168A89] px-6 py-4 text-center text-sm font-bold text-white transition hover:bg-[#117574] md:col-span-1 md:block"
            >
              Find a Room →
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-gray-100 bg-[#EAF4F2] px-5 pb-7 pt-16 md:pt-20">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-7 md:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex items-center gap-3 md:justify-center"
            >
              <div className="text-3xl font-bold text-[#168A89]">
                {feature.icon}
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#183B56]">
                  {feature.title}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {feature.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rooms */}
      <section
        id="rooms"
        className="mx-auto max-w-[1500px] px-5 py-20 md:px-10 md:py-24"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[4px] text-[#168A89]">
              Our Accommodation
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-[#183B56] md:text-4xl">
              Explore <span className="text-[#168A89]">Our Rooms</span>
            </h2>

            <p className="mt-3 text-sm text-gray-500 md:text-base">
              Choose a room that suits your comfort and budget.
            </p>
          </div>

          <p className="rounded-full border border-[#168A89] px-5 py-3 text-sm font-bold text-[#168A89]">
            {loading ? "Loading..." : `${availableRooms.length} Rooms Available`}
          </p>
        </div>

        {loading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-[360px] animate-pulse rounded-2xl bg-gray-200"
              />
            ))}
          </div>
        ) : availableRooms.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-sm">
            <div className="text-5xl">🏨</div>
            <h3 className="mt-5 text-xl font-bold">
              No rooms available right now
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Please check back once rooms have been added.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {availableRooms.map((room) => (
              <article
                key={room.id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={room.image_url || fallbackImage}
                    alt={room.name}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = fallbackImage;
                    }}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />

                  <span className="absolute bottom-4 left-4 rounded-full bg-teal-100 px-4 py-2 text-xs font-extrabold text-[#075B59] shadow-md">
                    {room.room_types?.type_name || "Hotel Room"}
                  </span>

                  <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-2 text-xs font-bold text-green-700 shadow">
                    Available
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-[#183B56]">
                      {room.name}
                    </h3>
                    <span className="shrink-0 text-xs font-semibold text-gray-400">
                      #{room.room_number}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                    {room.description || "Enjoy a comfortable and relaxing stay at GrandStay."}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-b border-gray-100 pb-4 text-xs font-medium text-gray-500">
                    <span>♙ {room.capacity} Guests</span>
                    <span className="text-gray-300">|</span>
                    <span>Room {room.room_number}</span>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xl font-extrabold text-[#183B56]">
                        ₹{Number(room.price).toLocaleString("en-IN")}
                      </p>
                      <p className="text-xs text-gray-400">per night</p>
                    </div>

                    <a
                      href={`/guest/book/${room.id}`}
                      className="rounded-xl bg-[#168A89] px-5 py-3 text-xs font-bold text-white shadow-md transition hover:bg-[#105E5D]"
                    >
                      Book Now →
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* About */}
      <section
        id="about"
        className="relative overflow-hidden bg-[#10374E] px-6 py-20 text-center text-white md:py-24"
      >
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#168A89]/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[4px] text-teal-300">
            Welcome to GrandStay
          </p>

          <h2 className="mt-5 text-3xl font-extrabold md:text-5xl">
            More than a stay.
            <br />
            A memorable experience.
          </h2>

          <p className="mt-6 text-sm leading-7 text-white/70 md:text-base">
            We provide comfortable accommodation and quality hospitality
            to make every guest's stay memorable. Discover your perfect
            room and enjoy a seamless booking experience with GrandStay.
          </p>

          <a
            href="#rooms"
            className="mt-8 inline-block rounded-xl bg-[#168A89] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#117574]"
          >
            Discover Our Rooms
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#08283B] px-6 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 md:flex-row">
          <div>
            <h2 className="text-2xl font-extrabold">GrandStay</h2>
            <p className="mt-1 text-xs tracking-wider text-white/50">
              STAY BETTER. FEEL AT HOME.
            </p>
          </div>

          <div className="flex gap-6 text-sm text-white/70">
            <a href="#home" className="hover:text-teal-300">Home</a>
            <a href="#rooms" className="hover:text-teal-300">Rooms</a>
            <a href="/guest/login" className="hover:text-teal-300">Login</a>
          </div>

          <p className="text-xs text-white/50">
            © 2026 GrandStay. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
