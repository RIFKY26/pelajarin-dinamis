import { adminClient, REQUIRED_TABLES, requireEnv } from "./lib/env";

async function main() {
  requireEnv(["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"]);
  console.log("✓ Env var lengkap (URL, anon key, service role key).");
  if ((process.env.SEED_DEMO_PASSWORD ?? "").length < 8) {
    console.log("! SEED_DEMO_PASSWORD belum diisi (min. 8 karakter). Dibutuhkan hanya untuk `npm run db:seed`.");
  }

  const admin = adminClient();
  const missing: string[] = [];
  for (const table of REQUIRED_TABLES) {
    const { error } = await admin.from(table).select("*", { head: true, count: "exact" }).limit(1);
    if (error) {
      missing.push(table);
      console.log(`  ✗ ${table}: ${error.message}`);
    } else {
      console.log(`  ✓ ${table}`);
    }
  }
  if (missing.length) {
    console.error(
      `\n✗ ${missing.length} tabel belum ada/tidak dapat diakses. Jalankan supabase/migrations/0001_initial_schema.sql` +
        " di Supabase Dashboard > SQL Editor, lalu ulangi `npm run db:check`.\n"
    );
    process.exit(1);
  }

  const { data, error } = await admin.rpc("gamification_global_level", { p_xp: 1260 });
  if (error || data !== 10) {
    console.error(`\n✗ Fungsi RPC belum lengkap atau tidak sinkron: ${error?.message ?? `level(1260)=${data}`}\n`);
    process.exit(1);
  }
  console.log("✓ Fungsi gamifikasi SQL tersedia.");
  console.log("\n✓ Database siap. Lanjut: npm run db:seed\n");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
