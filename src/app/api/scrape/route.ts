import { NextRequest, NextResponse } from 'next/server';
import { VertexAI, type Tool, type VertexInit } from '@google-cloud/vertexai';
import { verifyIdToken } from '@/lib/firebase-admin';

interface RecipeComponent {
  name: string;
  ingredients: string[];
  steps: string[];
}

interface ExtractedContent {
  name: string;
  ingredients: string[];
  steps: string[];
  components?: RecipeComponent[];
  category?: string;
  servings?: number;
  notes?: string;
}

const ALLOWED_SCRAPE_TYPES = ['recipe', 'article'] as const;
type ScrapeType = (typeof ALLOWED_SCRAPE_TYPES)[number];

const project = 'celssi';
/** Gemini 3.x is available on global / multi-region (eu, us) endpoints only. */
const location = 'eu';

const SYSTEM_INSTRUCTION =
  'You are a helpful assistant that can read web content using URL context tools.';

const PRIMARY_GENERATION_CONFIG = {
  maxOutputTokens: 8192,
  temperature: 0.1,
  topP: 0.8,
} as const;

/** Vertex URL context; SDK Tool union may lag behind API. */
const URL_CONTEXT_TOOLS = [{ urlContext: {} }] as unknown as Tool[];

type GenerativeModel = ReturnType<VertexAI['getGenerativeModel']>;

let model: GenerativeModel | null = null;

try {
  const isProduction = process.env.NODE_ENV === 'production';

  const vertexAIConfig: VertexInit = {
    project,
    location,
  };

  if (!isProduction && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    vertexAIConfig.googleAuthOptions = {
      keyFilename: './gcp-key.json',
    };
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    vertexAIConfig.googleAuthOptions = {
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    };
  }

  const vertexAI = new VertexAI(vertexAIConfig);
  model = vertexAI.getGenerativeModel({
    model: 'gemini-3.5-flash-lite',
    generationConfig: { ...PRIMARY_GENERATION_CONFIG },
    systemInstruction: SYSTEM_INSTRUCTION,
  });
} catch (initError) {
  console.error('Failed to initialize Vertex AI client:', initError);
}

interface TextPart {
  text?: string;
}

function joinPartsText(parts: TextPart[]): string {
  return parts
    .map(p => p.text ?? '')
    .join('')
    .trim();
}

function isScrapeType(value: unknown): value is ScrapeType {
  return (
    typeof value === 'string' &&
    (ALLOWED_SCRAPE_TYPES as readonly string[]).includes(value)
  );
}

function parseAllowedHttpUrl(urlString: string): URL | null {
  try {
    const u = new URL(urlString.trim());
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      return null;
    }
    return u;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : null;

    if (!token) {
      return NextResponse.json(
        { error: 'Kirjautuminen vaaditaan.' },
        { status: 401 }
      );
    }

    try {
      await verifyIdToken(token);
    } catch {
      return NextResponse.json(
        { error: 'Virheellinen tai vanhentunut istunto.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      url?: unknown;
      type?: unknown;
    };
    const rawUrl = body.url;
    const typeRaw = body.type;

    if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
      return NextResponse.json(
        { error: 'URL-osoite puuttuu.' },
        { status: 400 }
      );
    }

    const parsedUrl = parseAllowedHttpUrl(rawUrl);
    if (!parsedUrl) {
      return NextResponse.json(
        { error: 'Anna kelvollinen http- tai https-URL.' },
        { status: 400 }
      );
    }

    const url = parsedUrl.href;

    if (typeof typeRaw === 'string' && !isScrapeType(typeRaw)) {
      return NextResponse.json(
        {
          error: `Tuntematon tyyppi. Sallitut arvot: ${ALLOWED_SCRAPE_TYPES.join(', ')}.`,
        },
        { status: 400 }
      );
    }

    const type: ScrapeType = isScrapeType(typeRaw) ? typeRaw : 'recipe';

    const extractedData = await extractWithVertexAI(url, type);

    if (!extractedData || !extractedData.name) {
      return NextResponse.json(
        {
          error:
            'Sisällön tietojen hakeminen epäonnistui. Tarkista että URL on oikea.',
        },
        { status: 400 }
      );
    }

    const result = {
      ...extractedData,
      notes: `${extractedData.notes ? extractedData.notes + '\n\n' : ''}Lähde: ${url}`,
    };

    return NextResponse.json({
      [type]: result,
    });
  } catch (error) {
    console.error('Error extracting content:', error);
    const responseBody: { error: string; debug?: string } = {
      error: 'Sisällön hakeminen epäonnistui. Yritä myöhemmin uudelleen.',
    };
    if (process.env.NODE_ENV !== 'production') {
      responseBody.debug =
        error instanceof Error ? error.message : String(error);
    }
    return NextResponse.json(responseBody, { status: 500 });
  }
}

async function tryWorkaroundPromptAtIndex(
  generativeModel: GenerativeModel,
  workaroundPrompts: string[],
  index: number
): Promise<ExtractedContent | null> {
  if (index >= workaroundPrompts.length) {
    return null;
  }

  const retryPrompt = workaroundPrompts[index];

  try {
    const retryResult = await generativeModel.generateContent({
      contents: [{ role: 'user', parts: [{ text: retryPrompt }] }],
      tools: URL_CONTEXT_TOOLS,
      generationConfig: {
        maxOutputTokens: 4096,
        temperature: 0.4 + index * 0.1,
        topP: 0.9,
      },
    });

    const retryResponse = await retryResult.response;
    const retryParts = (retryResponse.candidates?.[0]?.content?.parts ||
      []) as TextPart[];
    const retryText = joinPartsText(retryParts);
    const retryFinishReason = retryResponse.candidates?.[0]?.finishReason;

    if (retryFinishReason !== 'RECITATION' && retryText.length > 50) {
      return parseAIResponse(retryText);
    }
  } catch {
    // try next prompt
  }

  return tryWorkaroundPromptAtIndex(
    generativeModel,
    workaroundPrompts,
    index + 1
  );
}

async function extractWithVertexAI(
  url: string,
  type: ScrapeType
): Promise<ExtractedContent | null> {
  try {
    if (!model) {
      console.error('Vertex AI model not initialized');
      return null;
    }

    const prompt = generateUrlPrompt(type, url);

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: URL_CONTEXT_TOOLS,
      generationConfig: { ...PRIMARY_GENERATION_CONFIG },
    });

    const responseObj = await result.response;

    const parts = (responseObj.candidates?.[0]?.content?.parts ||
      []) as TextPart[];
    const responseText = joinPartsText(parts);

    const candidate = responseObj.candidates?.[0];
    const finishReason = candidate?.finishReason;

    if (finishReason === 'RECITATION' || responseText.length < 50) {
      try {
        const workaroundPrompts = [
          `Analysoi ruokaohjeet sivustolta ${url} ja anna tulkintasi JSON-muodossa. Tiivistä keskeiset tiedot omin sanoin SUOMEKSI:
{
  "name": "ruoan nimi suomeksi",
  "ingredients": ["tiivistetty ainesosa 1", "tiivistetty ainesosa 2"],
  "steps": ["tiivistetty vaihe 1", "tiivistetty vaihe 2"],
  "category": "ruokalaji suomeksi"
}

TÄRKEÄÄ: Vastaa VAIN suomeksi, älä kopioi tekstiä suoraan vaan tulkitse omin sanoin.`,

          `Pura ruokatiedot sivustolta ${url} ja järjestä ne tähän muotoon SUOMEKSI:
{
  "name": "ruoan nimi",
  "ingredients": ["ainesosa 1", "ainesosa 2"],
  "steps": ["vaihe 1", "vaihe 2"],
  "category": "ruokatyyppi"
}

Käytä vain suomen kieltä ja omin sanoin kerrottuna.`,

          `Sivuston ${url} reseptin pohjalta, luo yksinkertaistettu versio JSON-muodossa SUOMEKSI:
{
  "name": "yksinkertaistettu nimi",
  "ingredients": ["perusainesosa 1", "perusainesosa 2"],
  "steps": ["yksinkertaistettu vaihe 1", "yksinkertaistettu vaihe 2"],
  "category": "ruokalaji"
}

Vastaa VAIN suomen kielellä ja omin sanoin.`,
        ];

        const retryFromWorkarounds = await tryWorkaroundPromptAtIndex(
          model,
          workaroundPrompts,
          0
        );

        if (retryFromWorkarounds) {
          return retryFromWorkarounds;
        }
      } catch {
        // All retry strategies failed
      }
    }

    if (!responseText) {
      return null;
    }

    return parseAIResponse(responseText);
  } catch (error) {
    console.error('Error in extractWithVertexAI:', error);
    return null;
  }
}

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    const result: string[] = [];
    for (const item of value) {
      const normalized = typeof item === 'string' ? item : String(item);
      if (normalized.trim().length > 0) {
        result.push(normalized);
      }
    }
    return result;
  }
  if (typeof value === 'string' && value.trim()) {
    return [value.trim()];
  }
  return [];
}

function normalizeRecipeComponent(raw: unknown): RecipeComponent | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const o = raw as Record<string, unknown>;
  const name = typeof o.name === 'string' ? o.name.trim() : '';
  if (!name) {
    return null;
  }
  return {
    name,
    ingredients: normalizeStringArray(o.ingredients),
    steps: normalizeStringArray(o.steps),
  };
}

function normalizeExtractedContent(data: unknown): ExtractedContent | null {
  if (!data || typeof data !== 'object') {
    return null;
  }
  const o = data as Record<string, unknown>;
  if (o.error) {
    return null;
  }
  const name = typeof o.name === 'string' ? o.name.trim() : '';
  if (!name) {
    return null;
  }

  const ingredients = normalizeStringArray(o.ingredients);
  const steps = normalizeStringArray(o.steps);

  let components: RecipeComponent[] | undefined;
  if (o.components !== undefined) {
    if (!Array.isArray(o.components)) {
      return null;
    }
    const comps = o.components
      .map(normalizeRecipeComponent)
      .filter((c): c is RecipeComponent => c !== null);
    if (o.components.length > 0 && comps.length === 0) {
      return null;
    }
    if (comps.length > 0) {
      components = comps;
    }
  }

  const out: ExtractedContent = { name, ingredients, steps };
  if (components) {
    out.components = components;
  }
  if (typeof o.category === 'string' && o.category.trim()) {
    out.category = o.category.trim();
  }
  if (typeof o.notes === 'string') {
    out.notes = o.notes;
  }
  if (typeof o.servings === 'number' && Number.isFinite(o.servings)) {
    out.servings = o.servings;
  } else if (typeof o.servings === 'string') {
    const n = Number(o.servings);
    if (Number.isFinite(n)) {
      out.servings = n;
    }
  }
  return out;
}

function parseAIResponse(responseText: string): ExtractedContent | null {
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const jsonText = jsonMatch ? jsonMatch[0] : responseText;

    const parsed: unknown = JSON.parse(jsonText.trim());
    return normalizeExtractedContent(parsed);
  } catch (parseError) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Failed to parse AI response:', parseError, responseText);
    }
    return null;
  }
}

function generateUrlPrompt(type: ScrapeType, url: string): string {
  switch (type) {
    case 'recipe':
      return `
Lue ja pura reseptitiedot tästä URL:sta: ${url}

Käytä URL-kontekstityökalua sivun sisällön lukemiseen. Analysoi resepti huolellisesti ja määritä, onko siinä useita erillisiä osia (kuten kakku + kuorrute, taikina + täyte, useita kerroksia jotka vaativat erillistä valmistusta). Käytä komponentteja vain jos on selvästi erilliset valmistusprosessit. Muuten käytä yksinkertaista rakennetta.

TÄRKEÄÄ: Vastaa VAIN suomen kielellä. Kaikki nimet, ainesosat ja ohjeet tulee olla suomeksi.

Moniosaisille resepteille, anna tulos muodossa:
{
  "name": "reseptin nimi suomeksi",
  "ingredients": [],
  "steps": [],
  "components": [
    {
      "name": "osan 1 nimi (esim. Kakku, Toffeetäyte)",
      "ingredients": ["TARKKA ainesosa mittoineen SUOMEKSI", "TARKKA ainesosa mittoineen SUOMEKSI", ...],
      "steps": ["TARKKA vaihe sellaisenaan SUOMEKSI", "TARKKA vaihe sellaisenaan SUOMEKSI", ...]
    },
    {
      "name": "osan 2 nimi suomeksi", 
      "ingredients": ["TARKKA ainesosa mittoineen SUOMEKSI", "TARKKA ainesosa mittoineen SUOMEKSI", ...],
      "steps": ["TARKKA vaihe sellaisenaan SUOMEKSI", "TARKKA vaihe sellaisenaan SUOMEKSI", ...]
    }
  ],
  "category": "kategoria (esim. Leivonnaiset, Pääruuat, Jälkiruuat)",
  "servings": numero_jos_löytyy,
  "notes": "lisätiedot_jos_löytyy"
}

CRITICAL: When using components, ensure:
1. Every ingredient from the original recipe appears in exactly one component
2. Every step from the original recipe appears in exactly one component  
3. No ingredients or steps are lost, modified, or duplicated
4. Preserve exact measurements, temperatures, and timing

Yksinkertaisille resepteille, käytä:
{
  "name": "reseptin nimi suomeksi",
  "ingredients": ["TARKKA ainesosa mittoineen SUOMEKSI", "TARKKA ainesosa mittoineen SUOMEKSI", ...],
  "steps": ["TARKKA vaihe sellaisenaan SUOMEKSI", "TARKKA vaihe sellaisenaan SUOMEKSI", ...],
  "category": "kategoria (esim. Leivonnaiset, Pääruuat, Jälkiruuat)",
  "servings": numero_jos_löytyy,
  "notes": "lisätiedot_jos_löytyy"
}

TÄRKEÄÄ:
- Vastaa VAIN puhtaalla JSON:lla, ei muuta tekstiä
- Jos reseptiä ei löydy, vastaa: {"error": "Ei reseptiä löytynyt"}
- SÄILYTÄ TARKAT mittasuhteet ainesosille (esim. "2 dl maitoa", "500 g jauhoja", "1 tl vaniljaa")
- Kopioi ainesosien määrät TÄSMÄLLEEN kuten lähteessä kirjoitettu - älä muunna tai muokkaa yksiköitä
- Kopioi ohjeiden vaiheet TÄSMÄLLEEN kuten kirjoitettu - älä tulkitse tai tiivistä
- Säilytä alkuperäinen sanamuoto, lämpötilat, ajat ja valmistustavat
- Jaa ohjeet selkeisiin vaiheisiin mutta pidä alkuperäinen kieli ja yksityiskohdat
- Käytä suomenkielisiä termejä kategorioille
- Moniosaisille resepteille, pidä pääainesosat ja -vaiheet tyhjinä ja laita kaikki komponentteihin
- Etsi malleja kuten: kakku + kuorrute, pohja + täyte, taikina + täyte, useita kerroksia
- Kun järjestät komponentteihin, varmista että KAIKKI ainesosat ja vaiheet säilyvät alkuperäisessä muodossaan
- VASTAA AINA SUOMEKSI - käännä englanninkieliset reseptit suomeksi mutta säilytä tarkat mitat

JSON:`;

    case 'article':
      return `
Extract the article content from: ${url}

Extract the article details and provide the output as a JSON object:
{
  "name": "article title",
  "ingredients": ["key point 1", "key point 2", ...],
  "steps": ["paragraph 1", "paragraph 2", ...],
  "category": "article category",
  "notes": "author, date, or metadata"
}

IMPORTANT:
- Respond with ONLY clean JSON
- If no article found, respond: {"error": "Ei artikkelia löytynyt"}
- Use "ingredients" for key points or bullet points
- Use "steps" for main content paragraphs
- No extra text

JSON:`;
  }
}
