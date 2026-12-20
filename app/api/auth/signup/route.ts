
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    const { full_name, email, password } = body;

    if (!full_name || !email || !password || password.length < 6) {
      return NextResponse.json(
        { error: "Enter valid details. Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name },
      },
    });

    if (error) throw error;

    return NextResponse.json({
      message: "Signup successful. Check your email if confirmation is required.",
      user: data.user,
    }, { status: 201 });

  } catch (error) {
  console.error("Signup error:", error);

  return NextResponse.json(
    {
      error: error instanceof Error ? error.message : String(error)
    },
    { status: 400 }
  );
}
}
