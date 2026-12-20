
import { NextResponse, connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  await connection();

  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!["registrar", "admin"].includes(profile?.role ?? "")) {
      return NextResponse.json(
        { error: "Registrar access required" },
        { status: 403 }
      );
    }

    const [roomsResult, bookingsResult, guestsResult] =
      await Promise.all([
        supabase
          .from("rooms")
          .select(
            "id, room_number, name, price, capacity, status, description, image_url"
          )
          .order("room_number"),

        supabase
          .from("bookings")
          .select(
            "id, user_id, room_id, check_in, check_out, total_amount, booking_status, created_at, profiles(full_name), rooms(room_number, name)"
          )
          .order("created_at", { ascending: false }),

        supabase
          .from("profiles")
          .select("id, full_name, created_at")
          .eq("role", "guest"),
      ]);

    if (
      roomsResult.error ||
      bookingsResult.error ||
      guestsResult.error
    ) {
      throw (
        roomsResult.error ||
        bookingsResult.error ||
        guestsResult.error
      );
    }

    const rooms = roomsResult.data ?? [];
    const bookings = bookingsResult.data ?? [];
    const guests = guestsResult.data ?? [];

    // Current date in Indian Standard Time
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    // Identify rooms occupied today
    const occupiedRoomIds = new Set(
      bookings
        .filter(
          (booking) =>
            booking.booking_status === "confirmed" &&
            booking.check_in <= today &&
            booking.check_out > today
        )
        .map((booking) => booking.room_id)
    );

    // Calculate the actual display status of every room
    const roomDetails = rooms.map((room) => {
      let currentStatus = room.status;

      if (room.status === "available" && occupiedRoomIds.has(room.id)) {
        currentStatus = "occupied";
      }

      return {
        ...room,
        current_status: currentStatus,
      };
    });

    const totalRooms = roomDetails.length;

    const occupiedRooms = roomDetails.filter(
      (room) => room.current_status === "occupied"
    ).length;

    const availableRooms = roomDetails.filter(
      (room) => room.current_status === "available"
    ).length;

    const confirmedBookings = bookings.filter(
      (booking) => booking.booking_status === "confirmed"
    );

    const totalRevenue = confirmedBookings.reduce(
      (sum, booking) => sum + Number(booking.total_amount || 0),
      0
    );

    // Revenue analytics based on booking creation date
    const getDateKey = (date: Date) =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(date);

    const todayDate = new Date(
      new Date().toLocaleString("en-US", {
        timeZone: "Asia/Kolkata",
      })
    );

    const weekly = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(todayDate);
      date.setDate(todayDate.getDate() - (6 - index));

      const key = getDateKey(date);

      return {
        label: date.toLocaleDateString("en-IN", {
          weekday: "short",
          timeZone: "Asia/Kolkata",
        }),
        date: key,
        revenue: 0,
      };
    });

    const monthly = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        todayDate.getFullYear(),
        todayDate.getMonth() - (5 - index),
        1
      );

      return {
        label: date.toLocaleDateString("en-IN", {
          month: "short",
          year: "numeric",
        }),
        key: `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`,
        revenue: 0,
      };
    });

    const annual = Array.from({ length: 5 }, (_, index) => {
      const year = todayDate.getFullYear() - (4 - index);

      return {
        label: String(year),
        key: String(year),
        revenue: 0,
      };
    });

    confirmedBookings.forEach((booking) => {
      if (!booking.created_at) return;

      const date = new Date(booking.created_at);
      const amount = Number(booking.total_amount || 0);

      const dateKey = getDateKey(date);
      const monthKey = dateKey.slice(0, 7);
      const yearKey = dateKey.slice(0, 4);

      const weekItem = weekly.find(
        (item) => item.date === dateKey
      );
      if (weekItem) weekItem.revenue += amount;

      const monthItem = monthly.find(
        (item) => item.key === monthKey
      );
      if (monthItem) monthItem.revenue += amount;

      const yearItem = annual.find(
        (item) => item.key === yearKey
      );
      if (yearItem) yearItem.revenue += amount;
    });

    return NextResponse.json({
      summary: {
        totalRooms,
        occupiedRooms,
        availableRooms,
        totalGuests: guests.length,
        totalBookings: bookings.length,
        totalRevenue,
      },

      rooms: roomDetails,
      bookings,
      guests,

      revenueAnalytics: {
        weekly,
        monthly,
        annual,
      },
    });
  } catch (error) {
    console.error("Registrar dashboard error:", error);

    return NextResponse.json(
      { error: "Unable to load dashboard" },
      { status: 500 }
    );
  }
}
