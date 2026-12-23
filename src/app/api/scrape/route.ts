import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { ALLOWED_EMAILS } from '@/lib/firebase';
import { verifyIdToken } from '@/lib/firebase-admin';
import {
  parseAIResponse,
  RECIPE_JSON_SCHEMA,
  type ExtractedContent,
} from '@/lib/scrapeParse';
import {
  consumeScrapeSlot,
  DailyScrapeQuotaExceededError,
} from '@/lib/scrapeQuota';

const ALLOWED_SCRAPE_TYPES = ['recipe'] as const;
type ScrapeType = (typeof ALLOWED_SCRAPE_TYPES)[number];

const project = 'celssi';
/** Gemini 3.x is available on global / multi-region (eu, us) endpoints only. */
const location = 'eu';
const MODEL = 'gemini-3.5-flash-lite';

const SYSTEM_INSTRUCTION =
  'You are a helpful assistant that can read web content using URL context tools.';

const PRIMARY_CONFIG = {
  maxOutputTokens: 8192,
  temperature: 0.1,
  topP: 0.8,
  responseMimeType: 'application/json',
  responseJsonSchema: RECIPE_JSON_SCHEMA,
  systemInstruction: SYSTEM_INSTRUCTION,
  tools: [{ urlContext: {} }],
};

let client: GoogleGenAI | null = null;

try {
  const isProduction = process.env.NODE_ENV === 'production';
  const googleAuthOptions: { keyFilename?: string } = {};

  if (!isProduction && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    googleAuthOptions.keyFilename = './gcp-key.json';
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    googleAuthOptions.keyFilename = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  }

  client = new GoogleGenAI({
    enterprise: true,
    project,
    location,
    googleAuthOptions:
      googleAuthOptions.keyFilename != null ? googleAuthOptions : undefined,
  });
} catch (initError) {
  console.error('Failed to initialize Vertex AI client:', initError);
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

    let email = '';
    try {
      const decoded = await verifyIdToken(token);
      email = decoded.email ?? '';
      if (!email || !ALLOWED_EMAILS.includes(email)) {
        return NextResponse.json(
          { error: 'Ei käyttöoikeutta.' },
          { status: 403 }
        );
      }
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

    try {
      await consumeScrapeSlot(email);
    } catch (error) {
      if (error instanceof DailyScrapeQuotaExceededError) {
        return NextResponse.json({ error: error.message }, { status: 429 });
      }
      console.error('Scrape quota consume failed:', error);
      return NextResponse.json(
        {
          error:
            'Hakukiintiön päivittäminen epäonnistui. Yritä hetken kuluttua uudelleen.',
        },
        { status: 503 }
      );
    }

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
  genai: GoogleGenAI,
  workaroundPrompts: string[],
  index: number
): Promise<ExtractedContent | null> {
  if (index >= workaroundPrompts.length) {
    return null;
  }

  const retryPrompt = workaroundPrompts[index];

  try {
    const retryResult = await genai.models.generateContent({
      model: MODEL,
      contents: retryPrompt,
      config: {
        maxOutputTokens: 4096,
        temperature: 0.4 + index * 0.1,
        topP: 0.9,
        responseMimeType: 'application/json',
        responseJsonSchema: RECIPE_JSON_SCHEMA,
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ urlContext: {} }],
      },
    });

    const retryText = retryResult.text?.trim() ?? '';
    const retryFinishReason = retryResult.candidates?.[0]?.finishReason;

    if (retryFinishReason !== 'RECITATION' && retryText.length > 50) {
      return parseAIResponse(retryText);
    }
  } catch {
    // try next prompt
  }

  return tryWorkaroundPromptAtIndex(genai, workaroundPrompts, index + 1);
}

async function extractWithVertexAI(
  url: string,
  type: ScrapeType
): Promise<ExtractedContent | null> {
  try {
    if (!client) {
      console.error('Vertex AI model not initialized');
      return null;
    }

    const prompt = generateUrlPrompt(type, url);

    const result = await client.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { ...PRIMARY_CONFIG },
    });

    const responseText = result.text?.trim() ?? '';
    const finishReason = result.candidates?.[0]?.finishReason;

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
          client,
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
  }
}
