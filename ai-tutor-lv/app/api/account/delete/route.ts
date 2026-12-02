import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function DELETE() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !anonKey || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Neizdevās dzēst kontu: trūkst nepieciešamo Supabase vides mainīgo." },
      { status: 500 },
    );
  }

  try {
    const supabase = await createClient();
    const { data: { user }, error: sessionError } = await supabase.auth.getUser();

    if (sessionError || !user) {
      return NextResponse.json(
        { error: "Lietotāja sesija nav aktīva. Pieslēdzies vēlreiz." },
        { status: 401 },
      );
    }

    const supabaseAdmin = createAdminClient();
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(user.id);

    if (deleteError) {
      console.error("Unable to delete Supabase user:", deleteError);
      return NextResponse.json(
        { error: "Kontu neizdevās dzēst. Mēģini vēlreiz pēc brīža." },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Account deletion failed:", error);
    return NextResponse.json(
      { error: "Kontu dzēšanas laikā radās neparedzēta kļūda." },
      { status: 500 },
    );
  }
}
