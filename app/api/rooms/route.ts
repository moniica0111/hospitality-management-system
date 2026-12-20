
import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";
export async function GET() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("rooms")
      .select("*, room_types(type_name)")
      .order("room_number");

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error("Rooms API error:", error);
    return NextResponse.json(
      { error: "Unable to fetch rooms" },
      { status: 500 }
    );
  }
}


export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await request.json();

  const { data, error } = await supabase
    .from("rooms")
    .insert(body)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id, ...updates } = await request.json();

  if (!id || Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Room ID and updates required" }, { status: 400 });
  }

  const allowed = ["room_number", "name", "room_type_id", "price", "capacity", "description", "image_url", "status"];

  if (Object.keys(updates).some(key => !allowed.includes(key))) {
    return NextResponse.json({ error: "Invalid room fields" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("rooms")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}

