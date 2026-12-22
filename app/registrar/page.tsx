
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface DashboardData {
  summary?: {
    totalRooms?: number;
    occupiedRooms?: number;
    availableRooms?: number;
    totalGuests?: number;
    totalBookings?: number;
    totalRevenue?: number;
  };
  rooms?: any[];
  bookings?: any[];
  guests?: any[];
  revenueAnalytics?: {
    weekly?: any[];
    monthly?: any[];
    annual?: any[];
  };
}

export default function RegistrarDashboard() {
  const router = useRouter();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [chartPeriod, setChartPeriod] = useState("monthly");
  const [actionKey, setActionKey] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/registrar");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load dashboard.");
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/guest/login");
    router.refresh();
  }

  async function performAction(
    action: string,
    bookingId?: number,
    roomId?: number
  ) {
    const key = `${action}-${bookingId ?? roomId}`;
    setActionKey(key);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/registrar", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          bookingId,
          roomId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Operation failed.");
      }

      setNotice(result.message || "Operation completed successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setActionKey("");
    }
  }

  const summary = data?.summary || {};
  const rooms = data?.rooms || [];
  const bookings = data?.bookings || [];
  const guests = data?.guests || [];

  const analytics = data?.revenueAnalytics || {};
  const chartData =
    analytics[chartPeriod as keyof typeof analytics] || [];

  const maxRevenue = Math.max(
    ...chartData.map((item: any) => Number(item.revenue || 0)),
    1
  );

 const [today, setToday] = useState("");

useEffect(() => {
  const now = new Date();

  const istTime = new Date(
    now.getTime() + 5.5 * 60 * 60 * 1000
  );

  const formattedDate = [
    istTime.getUTCFullYear(),
    String(istTime.getUTCMonth() + 1).padStart(2, "0"),
    String(istTime.getUTCDate()).padStart(2, "0"),
  ].join("-");

  setToday(formattedDate);
}, []);


  const pendingCheckIns = bookings.filter(
    (booking: any) =>
      booking.booking_status === "confirmed" &&
      booking.stay_status === "reserved" &&
      booking.check_in <= today &&
      booking.check_out > today
  );

  const currentGuests = bookings.filter(
    (booking: any) =>
      booking.booking_status === "confirmed" &&
      booking.stay_status === "checked_in"
  );

  const roomsToClean = rooms.filter(
    (room: any) => room.status === "needs_cleaning"
  );

  const stats = [
    {
      label: "Total Rooms",
      value: summary.totalRooms ?? rooms.length,
    },
    {
      label: "Occupied Rooms",
      value: summary.occupiedRooms ?? 0,
    },
    {
      label: "Available Rooms",
      value: summary.availableRooms ?? 0,
    },
    {
      label: "Registered Guests",
      value: summary.totalGuests ?? guests.length,
    },
    {
      label: "Total Bookings",
      value: summary.totalBookings ?? bookings.length,
    },
    {
      label: "Total Revenue",
      value: `₹${Number(
        summary.totalRevenue ?? 0
      ).toLocaleString("en-IN")}`,
    },
  ];

  function StatusBadge({ status }: { status: string }) {
    const style =
      status === "checked_in" || status === "occupied"
        ? "bg-green-100 text-green-700"
        : status === "checked_out"
        ? "bg-gray-100 text-gray-700"
        : status === "needs_cleaning"
        ? "bg-orange-100 text-orange-700"
        : status === "reserved" || status === "confirmed"
        ? "bg-blue-100 text-blue-700"
        : "bg-red-100 text-red-700";

    return (
      <span
        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${style}`}
      >
        {status?.replaceAll("_", " ") || "Unknown"}
      </span>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6F8] text-[#183B56] font-semibold">
        Loading Registrar Dashboard...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F6F8] text-[#172B3A]">

      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-[#183B56] text-white hidden md:flex flex-col p-6">
        <h1 className="text-2xl font-bold">GrandStay</h1>
        <p className="text-xs text-gray-300 mt-1">
          Registrar Portal
        </p>

        <div className="border-t border-white/20 my-8" />

        <p className="text-xs text-gray-400 font-semibold mb-4">
          HOTEL MANAGEMENT
        </p>

        {[
          ["overview", "Dashboard"],
          ["frontdesk", "Front Desk"],
          ["bookings", "Bookings"],
          ["guests", "Guests"],
          ["rooms", "Room Status"],
        ].map(([tab, label]) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setNotice("");
              setError("");
            }}
            className={`text-left px-4 py-3 rounded-lg mb-2 ${
              activeTab === tab
                ? "bg-[#168A89] text-white"
                : "text-gray-300 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}

        <div className="mt-auto">
          <button
            onClick={logout}
            className="w-full bg-white/10 hover:bg-white/20 rounded-lg py-3"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="md:ml-64">

        {/* HEADER */}
        <header className="bg-white px-6 md:px-10 py-5 flex justify-between items-center shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-[#183B56]">
              Registrar Dashboard
            </h2>
            <p className="text-sm text-gray-500">
              Hotel operations and reservation management
            </p>
          </div>

          <button
            onClick={logout}
            className="md:hidden bg-[#183B56] text-white px-4 py-2 rounded-lg"
          >
            Logout
          </button>

          <div className="hidden md:block text-right">
            <p className="font-semibold">Registrar</p>
            <p className="text-xs text-gray-500">Staff Portal</p>
          </div>
        </header>

        <div className="p-6 md:p-10">

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
              {error}
            </div>
          )}

          {notice && (
            <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg mb-6">
              {notice}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <>
              <div className="mb-8">
                <p className="text-[#168A89] text-sm font-semibold">
                  OPERATIONS OVERVIEW
                </p>
                <h1 className="text-3xl font-bold mt-2">
                  Hotel Dashboard
                </h1>
                <p className="text-gray-500 mt-2">
                  Monitor your hotel's current performance.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
                  >
                    <p className="text-gray-500 text-sm">
                      {stat.label}
                    </p>
                    <h3 className="text-2xl font-bold mt-4">
                      {stat.value}
                    </h3>
                  </div>
                ))}
              </div>

              {/* REVENUE ANALYTICS */}
              <section className="mt-10 bg-white rounded-xl p-6 shadow-sm">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                  <div>
                    <h2 className="text-xl font-bold">
                      Revenue Analytics
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Confirmed booking revenue over time
                    </p>
                  </div>

                  <div className="flex gap-2">
                    {["weekly", "monthly", "annual"].map((period) => (
                      <button
                        key={period}
                        onClick={() => setChartPeriod(period)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize ${
                          chartPeriod === period
                            ? "bg-[#183B56] text-white"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {period}
                      </button>
                    ))}
                  </div>
                </div>

                {chartData.length === 0 ? (
                  <p className="text-gray-500 py-12 text-center">
                    No revenue data available for this period.
                  </p>
                ) : (
                  <>
                    <div className="h-64 flex items-end gap-3 border-b border-l border-gray-200 px-3 pt-4">
                      {chartData.map((item: any, index: number) => {
                        const revenue = Number(item.revenue || 0);
                        const height =
                          revenue > 0
                            ? Math.max((revenue / maxRevenue) * 100, 4)
                            : 2;

                        return (
                          <div
                            key={item.date || item.key || index}
                            className="flex-1 h-full flex flex-col justify-end items-center group"
                          >
                            <span className="text-xs text-gray-500 mb-2 opacity-0 group-hover:opacity-100">
                              ₹{revenue.toLocaleString("en-IN")}
                            </span>

                            <div
                              className="w-full max-w-14 bg-[#168A89] hover:bg-[#183B56] rounded-t-md transition-all"
                              style={{ height: `${height}%` }}
                              title={`₹${revenue.toLocaleString("en-IN")}`}
                            />

                            <span className="text-xs text-gray-500 mt-3 whitespace-nowrap">
                              {item.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-6 flex justify-between text-sm">
                      <span className="text-gray-500">
                        Total for selected period
                      </span>
                      <strong className="text-[#168A89] text-lg">
                        ₹
                        {chartData
                          .reduce(
                            (sum: number, item: any) =>
                              sum + Number(item.revenue || 0),
                            0
                          )
                          .toLocaleString("en-IN")}
                      </strong>
                    </div>
                  </>
                )}
              </section>

              {/* ROOM SUMMARY */}
              <section className="mt-10 bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold mb-5">
                  Room Status Overview
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      label: "Available",
                      value: summary.availableRooms ?? 0,
                      color: "text-green-700 bg-green-50",
                    },
                    {
                      label: "Occupied",
                      value: summary.occupiedRooms ?? 0,
                      color: "text-red-700 bg-red-50",
                    },
                    {
                      label: "Needs Cleaning",
                      value: roomsToClean.length,
                      color: "text-orange-700 bg-orange-50",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`p-5 rounded-xl ${item.color}`}
                    >
                      <p className="text-sm">{item.label}</p>
                      <p className="text-3xl font-bold mt-2">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* RECENT BOOKINGS */}
              <section className="mt-10 bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold mb-5">
                  Recent Reservations
                </h2>

                {bookings.length === 0 ? (
                  <p className="text-gray-500">
                    No reservations available.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-[#F5F6F8]">
                        <tr>
                          <th className="p-3">Booking ID</th>
                          <th className="p-3">Guest</th>
                          <th className="p-3">Room</th>
                          <th className="p-3">Check-in</th>
                          <th className="p-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.slice(0, 5).map((booking: any) => (
                          <tr key={booking.id} className="border-b">
                            <td className="p-3">#{booking.id}</td>
                            <td className="p-3">
                              {booking.profiles?.full_name || "Guest"}
                            </td>
                            <td className="p-3">
                              {booking.rooms?.room_number || "-"}
                            </td>
                            <td className="p-3">{booking.check_in}</td>
                            <td className="p-3">
                              <StatusBadge
                                status={booking.stay_status || booking.booking_status}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {/* FRONT DESK */}
          {activeTab === "frontdesk" && (
            <>
              <div className="mb-8">
                <p className="text-[#168A89] text-sm font-semibold">
                  FRONT DESK OPERATIONS
                </p>
                <h1 className="text-3xl font-bold mt-2">
                  Check-in & Check-out
                </h1>
                <p className="text-gray-500 mt-2">
                  Manage guest arrivals, departures and room readiness.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
                {[
                  {
                    label: "Pending Check-ins",
                    value: pendingCheckIns.length,
                    color: "bg-blue-50 text-blue-700",
                  },
                  {
                    label: "Current Guests",
                    value: currentGuests.length,
                    color: "bg-green-50 text-green-700",
                  },
                  {
                    label: "Rooms to Clean",
                    value: roomsToClean.length,
                    color: "bg-orange-50 text-orange-700",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-xl p-6 ${item.color}`}
                  >
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-3xl font-bold mt-3">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* PENDING CHECK-INS */}
              <section className="bg-white rounded-xl shadow-sm p-6 mb-8">
                <div className="mb-5">
                  <h2 className="text-xl font-bold">
                    Pending Check-ins
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Confirmed reservations scheduled for today.
                  </p>
                </div>

                {pendingCheckIns.length === 0 ? (
                  <p className="text-gray-500 py-6 text-center">
                    No guests are waiting to check in today.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[650px]">
                      <thead className="bg-[#F5F6F8]">
                        <tr>
                          <th className="p-3">Booking ID</th>
                          <th className="p-3">Guest</th>
                          <th className="p-3">Room</th>
                          <th className="p-3">Check-in Date</th>
                          <th className="p-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingCheckIns.map((booking: any) => (
                          <tr key={booking.id} className="border-b">
                            <td className="p-3">#{booking.id}</td>
                            <td className="p-3 font-medium">
                              {booking.profiles?.full_name || "Guest"}
                            </td>
                            <td className="p-3">
                              {booking.rooms?.room_number || "-"}
                            </td>
                            <td className="p-3">{booking.check_in}</td>
                            <td className="p-3">
                              <button
                                disabled={!!actionKey}
                                onClick={() =>
                                  performAction("check-in", booking.id)
                                }
                                className="bg-[#168A89] hover:bg-[#117170] disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                              >
                                {actionKey === `check-in-${booking.id}`
                                  ? "Processing..."
                                  : "Check In"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* CURRENT GUESTS */}
              <section className="bg-white rounded-xl shadow-sm p-6 mb-8">
                <div className="mb-5">
                  <h2 className="text-xl font-bold">
                    Currently Checked-in Guests
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Guests currently staying at the hotel.
                  </p>
                </div>

                {currentGuests.length === 0 ? (
                  <p className="text-gray-500 py-6 text-center">
                    No guests are currently checked in.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[650px]">
                      <thead className="bg-[#F5F6F8]">
                        <tr>
                          <th className="p-3">Booking ID</th>
                          <th className="p-3">Guest</th>
                          <th className="p-3">Room</th>
                          <th className="p-3">Actual Check-in</th>
                          <th className="p-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentGuests.map((booking: any) => (
                          <tr key={booking.id} className="border-b">
                            <td className="p-3">#{booking.id}</td>
                            <td className="p-3 font-medium">
                              {booking.profiles?.full_name || "Guest"}
                            </td>
                            <td className="p-3">
                              {booking.rooms?.room_number || "-"}
                            </td>
                            <td className="p-3">
                              {booking.actual_check_in
                                ? new Date(
                                    booking.actual_check_in
                                  ).toLocaleString("en-IN")
                                : "-"}
                            </td>
                            <td className="p-3">
                              <button
                                disabled={!!actionKey}
                                onClick={() =>
                                  performAction("check-out", booking.id)
                                }
                                className="bg-[#183B56] hover:bg-[#102B40] disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                              >
                                {actionKey === `check-out-${booking.id}`
                                  ? "Processing..."
                                  : "Check Out"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* ROOMS TO CLEAN */}
              <section className="bg-white rounded-xl shadow-sm p-6">
                <div className="mb-5">
                  <h2 className="text-xl font-bold">
                    Rooms Awaiting Cleaning
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Mark the room available after cleaning is completed.
                  </p>
                </div>

                {roomsToClean.length === 0 ? (
                  <p className="text-gray-500 py-6 text-center">
                    No rooms are currently waiting for cleaning.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {roomsToClean.map((room: any) => (
                      <div
                        key={room.id}
                        className="border border-orange-200 bg-orange-50/40 rounded-xl p-5"
                      >
                        <p className="text-xs text-gray-500">
                          ROOM {room.room_number}
                        </p>
                        <h3 className="font-bold text-lg mt-2">
                          {room.name}
                        </h3>

                        <div className="mt-3">
                          <StatusBadge status="needs_cleaning" />
                        </div>

                        <button
                          disabled={!!actionKey}
                          onClick={() =>
                            performAction("mark-cleaned", undefined, room.id)
                          }
                          className="w-full mt-5 bg-[#168A89] hover:bg-[#117170] disabled:opacity-50 text-white py-2.5 rounded-lg font-semibold text-sm"
                        >
                          {actionKey === `mark-cleaned-${room.id}`
                            ? "Updating..."
                            : "Mark as Available"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* BOOKINGS */}
          {activeTab === "bookings" && (
            <section className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-2xl font-bold mb-6">
                Booking Management
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[700px]">
                  <thead className="bg-[#F5F6F8]">
                    <tr>
                      <th className="p-3">Booking ID</th>
                      <th className="p-3">Guest</th>
                      <th className="p-3">Room</th>
                      <th className="p-3">Check-in</th>
                      <th className="p-3">Check-out</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Stay Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking: any) => (
                      <tr key={booking.id} className="border-b">
                        <td className="p-3">#{booking.id}</td>
                        <td className="p-3">
                          {booking.profiles?.full_name || "Guest"}
                        </td>
                        <td className="p-3">
                          {booking.rooms?.room_number || "-"}
                        </td>
                        <td className="p-3">{booking.check_in}</td>
                        <td className="p-3">{booking.check_out}</td>
                        <td className="p-3">
                          ₹{Number(booking.total_amount).toLocaleString("en-IN")}
                        </td>
                        <td className="p-3">
                          <StatusBadge
                            status={booking.stay_status || booking.booking_status}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* GUESTS */}
          {activeTab === "guests" && (
            <section className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-2xl font-bold mb-6">
                Registered Guests
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#F5F6F8]">
                    <tr>
                      <th className="p-3">Guest Name</th>
                      <th className="p-3">Account ID</th>
                      <th className="p-3">Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guests.map((guest: any) => (
                      <tr key={guest.id} className="border-b">
                        <td className="p-3">{guest.full_name}</td>
                        <td className="p-3 text-sm">{guest.id}</td>
                        <td className="p-3">Guest</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ROOM STATUS */}
          {activeTab === "rooms" && (
            <section>
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Room Status</h2>
                <p className="text-gray-500 mt-1">
                  Live room availability and occupancy
                </p>
              </div>

              {rooms.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center text-gray-500">
                  No rooms found in the database.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {rooms.map((room: any) => {
                    const status = room.current_status || room.status;

                    return (
                      <div
                        key={room.id}
                        className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
                      >
                        <div className="flex justify-between items-start gap-3">
                          <div>
                            <p className="text-sm text-gray-500">
                              ROOM {room.room_number}
                            </p>
                            <h3 className="text-lg font-bold mt-2">
                              {room.name}
                            </h3>
                          </div>

                          <StatusBadge status={status} />
                        </div>

                        <div className="mt-5 space-y-2 text-sm text-gray-600">
                          <p>
                            Price: ₹{Number(room.price).toLocaleString("en-IN")} / night
                          </p>
                          <p>Capacity: {room.capacity} guests</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

        </div>
      </div>
    </main>
  );
}
