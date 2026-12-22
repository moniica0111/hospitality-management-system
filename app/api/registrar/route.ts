
import { NextResponse, connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function getRegistrar(supabase: any) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, error: "Unauthorized", status: 401 };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!["registrar", "admin"].includes(profile?.role ?? "")) {
    return {
      user: null,
      error: "Registrar access required",
      status: 403,
    };
  }

  return { user, error: null, status: 200 };
}

function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// GET: Registrar dashboard
export async function GET() {
  await connection();

  try {
    const supabase = await createClient();
    const auth = await getRegistrar(supabase);

    if (!auth.user) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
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
            "id, user_id, room_id, check_in, check_out, total_amount, booking_status, stay_status, actual_check_in, actual_check_out, created_at, profiles(full_name), rooms(room_number, name)"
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

    const checkedInRoomIds = new Set(
      bookings
        .filter(
          (booking) =>
            booking.booking_status === "confirmed" &&
            booking.stay_status === "checked_in"
        )
        .map((booking) => booking.room_id)
    );

    const roomDetails = rooms.map((room) => ({
      ...room,
      current_status: checkedInRoomIds.has(room.id)
        ? "occupied"
        : room.status,
    }));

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
      (sum, booking) =>
        sum + Number(booking.total_amount || 0),
      0
    );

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

      return {
        label: date.toLocaleDateString("en-IN", {
          weekday: "short",
          timeZone: "Asia/Kolkata",
        }),
        date: getDateKey(date),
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

      const dateKey = getDateKey(
        new Date(booking.created_at)
      );
      const amount = Number(booking.total_amount || 0);

      const weekItem = weekly.find(
        (item) => item.date === dateKey
      );
      if (weekItem) weekItem.revenue += amount;

      const monthItem = monthly.find(
        (item) => item.key === dateKey.slice(0, 7)
      );
      if (monthItem) monthItem.revenue += amount;

      const yearItem = annual.find(
        (item) => item.key === dateKey.slice(0, 4)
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

// PATCH: Front desk check-in, check-out and room cleaning
export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const auth = await getRegistrar(supabase);

    if (!auth.user) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    const body = await request.json();
    const { action, bookingId, roomId } = body;

    // CHECK-IN
    if (action === "check-in") {
      if (!bookingId) {
        return NextResponse.json(
          { error: "Booking ID is required" },
          { status: 400 }
        );
      }

      const { data: booking, error: bookingError } =
        await supabase
          .from("bookings")
          .select("id, room_id, check_in, check_out, booking_status, stay_status")
          .eq("id", bookingId)
          .single();

      if (bookingError || !booking) {
        return NextResponse.json(
          { error: "Booking not found" },
          { status: 404 }
        );
      }

      if (
        booking.booking_status !== "confirmed" ||
        booking.stay_status !== "reserved"
      ) {
        return NextResponse.json(
          { error: "This booking cannot be checked in" },
          { status: 400 }
        );
      }

      const today = getTodayIST();

      if (today < booking.check_in || today >= booking.check_out) {
        return NextResponse.json(
          { error: "Check-in is only allowed during the booked stay dates" },
          { status: 400 }
        );
      }

      const { data: updatedBooking, error } = await supabase
        .from("bookings")
        .update({
          stay_status: "checked_in",
          actual_check_in: new Date().toISOString(),
        })
        .eq("id", bookingId)
        .eq("stay_status", "reserved")
        .select()
        .maybeSingle();

      if (error || !updatedBooking) {
        return NextResponse.json(
          { error: "Booking was already updated. Refresh and try again." },
          { status: 409 }
        );
      }

      const { error: roomError } = await supabase
        .from("rooms")
        .update({ status: "occupied" })
        .eq("id", booking.room_id);

      if (roomError) {
        console.error("Room status update error:", roomError);

        return NextResponse.json(
          { error: "Check-in recorded, but room status update failed. Please refresh and verify." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: "Guest checked in successfully",
        booking: updatedBooking,
      });
    }

    // CHECK-OUT
    if (action === "check-out") {
      if (!bookingId) {
        return NextResponse.json(
          { error: "Booking ID is required" },
          { status: 400 }
        );
      }

      const { data: updatedBooking, error } = await supabase
        .from("bookings")
        .update({
          stay_status: "checked_out",
          actual_check_out: new Date().toISOString(),
        })
        .eq("id", bookingId)
        .eq("booking_status", "confirmed")
        .eq("stay_status", "checked_in")
        .select("id, room_id, stay_status")
        .maybeSingle();

      if (error || !updatedBooking) {
        return NextResponse.json(
          { error: "Guest is not currently checked in, or booking was already updated." },
          { status: 409 }
        );
      }

      const { error: roomError } = await supabase
        .from("rooms")
        .update({ status: "needs_cleaning" })
        .eq("id", updatedBooking.room_id);

      if (roomError) {
        console.error("Room status update error:", roomError);

        return NextResponse.json(
          { error: "Check-out recorded, but room status update failed. Please refresh and verify." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: "Guest checked out successfully. Room needs cleaning.",
        booking: updatedBooking,
      });
    }

    // MARK ROOM AVAILABLE AFTER CLEANING
    if (action === "mark-cleaned") {
      if (!roomId) {
        return NextResponse.json(
          { error: "Room ID is required" },
          { status: 400 }
        );
      }

      const { data: activeBooking, error: activeError } =
        await supabase
          .from("bookings")
          .select("id")
          .eq("room_id", roomId)
          .eq("booking_status", "confirmed")
          .eq("stay_status", "checked_in")
          .maybeSingle();

      if (activeError) throw activeError;

      if (activeBooking) {
        return NextResponse.json(
          { error: "Cannot mark a room available while a guest is checked in." },
          { status: 409 }
        );
      }

      const { data: room, error: roomError } = await supabase
        .from("rooms")
        .update({ status: "available" })
        .eq("id", roomId)
        .eq("status", "needs_cleaning")
        .select("id, room_number, status")
        .maybeSingle();

      if (roomError) throw roomError;

      if (!room) {
        return NextResponse.json(
          { error: "Room is not waiting for cleaning, or room was already updated." },
          { status: 409 }
        );
      }

      return NextResponse.json({
        message: "Room marked as available",
        room,
      });
    }

    return NextResponse.json(
      { error: "Invalid action" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Registrar front desk error:", error);

    return NextResponse.json(
      { error: "Unable to complete front desk operation" },
      { status: 500 }
    );
  }
}
