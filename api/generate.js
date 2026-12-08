export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { imageBase64, mimeType } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY belum diatur di Vercel." });
    }

    const prompt = `Kamu adalah guru sains SMA dan insinyur simulasi ahli. Analisis gambar praktikum ini.
Berikan keluaran dalam format JSON persis tanpa markdown \`\`\`json:
{
  "judul": "Judul singkat praktikum maks 5 kata",
  "penjelasan": "Penjelasan lengkap tujuan, alat & bahan, rumus sains, dan langkah percobaan dalam format HTML sederhana (<p>, <ul>, <li>, <b>)",
  "kode_html": "SATU file kode HTML5 lengkap mandiri (berisi HTML, CSS, dan JavaScript menggunakan <canvas> atau <svg>) yang menampilkan simulasi praktikum interaktif dengan slider pengatur variabel dan perhitungan rumus sains nyata secara real-time. Gunakan warna latar belakang #FFFDF9 dan font Plus Jakarta Sans."
}`;

    const url = `https://googleapis.com{apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType || "image/jpeg",
                  data: imageBase64,
                },
              },
            ],
          },
        ],
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error?.message || "Gagal memanggil Gemini API");
    }

    const rawText = result.candidates[0].content.parts[0].text;
    const cleanText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleanText);

    return res.status(200).json(parsed);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
