
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("bookings")
      .select("*, rooms(room_number, name, price)")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error("Booking fetch error:", error);
    return NextResponse.json(
      { error: "Unable to fetch bookings" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Please login first" }, { status: 401 });
    }

    const body = await request.json();
    const { room_id, check_in, check_out, adults, children } = body;

    if (
      !room_id ||
      !check_in ||
      !check_out ||
      !Number.isInteger(adults) ||
      !Number.isInteger(children) ||
      adults < 1 ||
      children < 0
    ) {
      return NextResponse.json({ error: "Invalid booking details" }, { status: 400 });
    }

    const start = new Date(`${check_in}T00:00:00Z`);
    const end = new Date(`${check_out}T00:00:00Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start.toISOString().slice(0, 10) !== check_in ||
      end.toISOString().slice(0, 10) !== check_out ||
      start < today ||
      end <= start
    ) {
      return NextResponse.json({ error: "Invalid booking dates" }, { status: 400 });
    }

    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("id, price, capacity, status")
      .eq("id", room_id)
      .single();

    if (roomError || !room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    if (room.status !== "available" || adults + children > room.capacity) {
      return NextResponse.json({ error: "Room is unavailable or guest capacity exceeded" }, { status: 400 });
    }

    const numberOfDays = Math.round(
      (end.getTime() - start.getTime()) / 86400000
    );

    const totalAmount = numberOfDays * Number(room.price);

    const { data, error } = await supabase
      .from("bookings")
      .insert({
        user_id: user.id,
        room_id,
        check_in,
        check_out,
        adults,
        children,
        total_amount: totalAmount,
        booking_status: "confirmed",
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23P01") {
        return NextResponse.json(
          { error: "This room is already booked for these dates" },
          { status: 409 }
        );
      }
      throw error;
    }

    return NextResponse.json(
      { message: "Room booked successfully!", booking: data },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking creation error:", error);
    return NextResponse.json(
      { error: "Unable to create booking" },
      { status: 500 }
    );
  }
}
