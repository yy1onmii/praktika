const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM = `Kamu pengembang media ajar untuk SMA/SMK Indonesia. Dari foto LKPD atau soal studi kasus, tentukan mata pelajaran (IPA: Fisika/Kimia/Biologi; IPS: Geografi/Sejarah/Ekonomi/Sosiologi), lalu buat SATU berkas HTML mandiri (tanpa CDN, tanpa library, tanpa jaringan):
- IPA: simulasi 2D (Canvas/SVG) dengan slider variabel bebas (massa, suhu, sudut, tegangan, konsentrasi, dst.), hitung rumus sains secara real-time dan tampilkan hasilnya.
- IPS: animasi vektor 2D bergaya motion graphics (SVG) dengan tombol play/pause, timeline scrubber, narasi tiap adegan memakai speechSynthesis (lang id-ID) beserta subtitle, dan elemen interaktif sesuai rumpun (peta pergerakan, lini masa, kurva ekonomi, atau ilustrasi kasus sosiologi).
Aturan: bahasa Indonesia, responsif, palet krim/cokelat (#FAF6EE, #3A3128, #967D64), fakta sesuai kurikulum, jangan mengarang data yang tidak ada di soal.
Format jawaban PERSIS (tanpa teks lain):
<judul>judul materi</judul>
<mapel>IPA atau IPS</mapel>
<kode>dokumen HTML lengkap</kode>
<penjelasan>markdown sederhana: "## Judul bagian" dan butir "- isi"</penjelasan>
Isi penjelasan IPA: Tujuan Praktikum, Alat dan Bahan, Hukum dan Rumus, Langkah Percobaan.
Isi penjelasan IPS: Ringkasan Konsep, Konteks Kronologis/Spasial, Fakta Kunci, Pertanyaan Pemantik Diskusi.`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { image, subject } = await req.json();
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: Deno.env.get("ANTHROPIC_MODEL") ?? "claude-sonnet-5-5",
        max_tokens: 12000,
        system: SYSTEM,
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
            { type: "text", text: `Mata pelajaran: ${subject === "auto" ? "deteksi otomatis" : subject}. Buat visualisasinya.` },
          ],
        }],
      }),
    });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error?.message ?? "Gagal memanggil AI");

    const text: string = j.content.map((c: { text?: string }) => c.text ?? "").join("");
    const pick = (k: string) => text.match(new RegExp(`<${k}>([\\s\\S]*?)</${k}>`))?.[1]?.trim();
    const html = pick("kode")?.replace(/^```html\s*|```$/g, "");
    if (!html) throw new Error("Hasil AI tidak lengkap");

    return json({
      judul: pick("judul") ?? "Tanpa judul",
      mapel: pick("mapel")?.toUpperCase().includes("IPS") ? "IPS" : "IPA",
      html,
      penjelasan: pick("penjelasan") ?? "",
    });
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
