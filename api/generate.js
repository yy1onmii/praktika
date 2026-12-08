import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { imageBase64, mimeType } = req.body;
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `Kamu adalah guru sains SMA dan insinyur simulasi ahli. Analisis gambar tugas praktikum ini.
Berikan keluaran dalam format JSON murni dengan 3 properti:
- "judul": string (judul singkat praktikum maksimal 5 kata)
- "penjelasan": string (penjelasan tujuan, alat & bahan, rumus sains, serta langkah percobaan dalam format HTML sederhana seperti <p>, <b>, <ul>, <li>)
- "kode_html": string (SATU dokumen kode HTML5 lengkap mandiri dengan CSS dan JavaScript menggunakan <canvas> atau <svg>, memiliki slider pengatur variabel interaktif, perhitungan rumus sains nyata secara real-time, dan desain bersih berlatar #FFFDF9)

Pastikan keluaran HANYA JSON valid tanpa blok markdown.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: mimeType || "image/jpeg",
          },
        },
        prompt,
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    const data = JSON.parse(response.text);
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
