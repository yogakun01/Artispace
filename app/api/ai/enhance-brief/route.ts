import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Model fallback chain: most capable → most stable
const MODEL_FALLBACK_CHAIN = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
];

// Retry with exponential backoff for transient errors (503, 429)
async function generateWithRetry(
  modelName: string,
  prompt: string,
  maxRetries = 2
): Promise<string> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (err: any) {
      const isRetryable =
        err?.message?.includes('503') ||
        err?.message?.includes('overloaded') ||
        err?.message?.includes('429') ||
        err?.status === 503 ||
        err?.status === 429;

      if (isRetryable && attempt < maxRetries) {
        // Exponential backoff: 1s, 2s
        const delay = 1000 * Math.pow(2, attempt);
        console.warn(
          `[enhance-brief] ${modelName} attempt ${attempt + 1} failed (retryable). Retrying in ${delay}ms...`
        );
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }

      // Non-retryable or out of retries — throw to outer loop
      throw err;
    }
  }
  throw new Error(`All ${maxRetries + 1} attempts failed for model ${modelName}`);
}

// Structured fallback response when ALL AI models fail
function buildFallbackResponse(title: string, description: string, category: string) {
  return {
    enhanced_description:
      description ||
      `Proyek ${category || 'desain'} dengan judul "${title}". Deskripsi lengkap akan diisi oleh klien. AI enhancement tidak tersedia saat ini — silakan isi manual atau coba lagi nanti.`,
    keywords: category ? [category] : ['desain', 'freelance'],
    suggested_skills: ['Desain Grafis', 'Komunikasi Visual'],
    complexity: 'medium',
    _fallback: true, // Flag agar UI bisa menampilkan warning
  };
}

// Parse and clean Gemini raw text output to JSON
function parseGeminiOutput(text: string): any {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '');
  return JSON.parse(cleaned);
}

export async function POST(req: NextRequest) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { success: false, error: 'GEMINI_API_KEY tidak dikonfigurasi.' },
      { status: 500 }
    );
  }

  const body = await req.json();
  const { title, description, category, budget, timeline, style_preference } = body;

  const prompt = `Anda adalah AI Project Manager dan Technical Architect di platform freelance "Artispace".
Tugas Anda adalah menganalisis permintaan proyek klien (brief) yang singkat/kasar, lalu mengembangkannya menjadi spesifikasi proyek yang sangat profesional, detail, dan terstruktur.

Berikut adalah data brief awal klien:
- Judul: ${title || 'Tidak ada judul'}
- Deskripsi: ${description || 'Tidak ada deskripsi'}
- Kategori: ${category || 'Lainnya'}
- Budget: Rp ${budget || 0}
- Timeline: ${timeline || 'Fleksibel'}
- Gaya Visual: ${style_preference || 'Tidak ada'}

Instruksi:
1. "enhanced_description": Tulis ulang deskripsi tersebut menjadi 1-2 paragraf profesional yang menjelaskan tujuan proyek, ruang lingkup teknis, dan nuansa desain yang diinginkan.
2. "keywords": Berikan maksimal 5 kata kunci singkat yang mendeskripsikan tipe proyek atau industri.
3. "suggested_skills": Berikan maksimal 5 skill spesifik yang harus dimiliki desainer (contoh: Figma, Blender, Logo Design).
4. "complexity": Evaluasi kompleksitas proyek: "low", "medium", atau "high" berdasarkan budget, timeline, dan deskripsi.

PENTING: Output Anda HARUS berupa JSON murni yang valid tanpa ada tambahan teks apapun dan tanpa blok kode (tanpa awalan \`\`\`json). Gunakan struktur berikut:
{
  "enhanced_description": "...",
  "keywords": ["...", "..."],
  "suggested_skills": ["...", "..."],
  "complexity": "..."
}`;

  // Try each model in the fallback chain
  for (const modelName of MODEL_FALLBACK_CHAIN) {
    try {
      console.log(`[enhance-brief] Trying model: ${modelName}`);
      const rawText = await generateWithRetry(modelName, prompt, 2);
      const aiData = parseGeminiOutput(rawText);
      console.log(`[enhance-brief] Success with model: ${modelName}`);
      return NextResponse.json({ success: true, data: aiData, model_used: modelName });
    } catch (err: any) {
      console.warn(`[enhance-brief] Model ${modelName} failed: ${err?.message}`);
      // Continue to next model in fallback chain
    }
  }

  // All models failed — return structured fallback so UI doesn't crash
  console.error('[enhance-brief] All models exhausted. Returning safe fallback response.');
  const fallbackData = buildFallbackResponse(title, description, category);
  return NextResponse.json({
    success: true, // Return true so UI shows the result, not a crash
    data: fallbackData,
    model_used: 'fallback',
    warning:
      'Layanan AI sedang sibuk. Hasil ini adalah fallback otomatis — Anda tetap bisa melanjutkan atau coba enhance lagi.',
  });
}
