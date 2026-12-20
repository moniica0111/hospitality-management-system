
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Authenticate user and establish Supabase session cookies.
    const { data: authData, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (loginError || !authData.user) {
      return NextResponse.json(
        { error: loginError?.message || "Login failed." },
        { status: 401 }
      );
    }

    // Fetch the user's profile and role.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", authData.user.id)
      .single();

    if (profileError || !profile) {
      console.error("Profile fetch error:", profileError);

      await supabase.auth.signOut();

      return NextResponse.json(
        { error: "User profile not found. Please contact the administrator." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Login successful.",
      user: {
        id: authData.user.id,
        email: authData.user.email,
      },
      profile: {
        id: profile.id,
        full_name: profile.full_name,
        role: profile.role,
      },
    });
  } catch (error) {
    console.error("Login API error:", error);

    return NextResponse.json(
      { error: "Something went wrong during login." },
      { status: 500 }
    );
  }
}
