import { NextRequest, NextResponse } from 'next/server';
import { VertexAI } from '@google-cloud/vertexai';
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

const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'celssi';
const location = 'us-central1';

// Initialize Vertex AI client
let vertexAI: VertexAI;
let model: any;

try {
  const isProduction = process.env.NODE_ENV === 'production';

  let vertexAIConfig: any = {
    project: project,
    location: location,
  };

  if (!isProduction && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    // Local development with key file
    vertexAIConfig.googleAuthOptions = {
      keyFilename: './gcp-key.json',
    };
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    // Environment variable set
    vertexAIConfig.googleAuthOptions = {
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    };
  }

  vertexAI = new VertexAI(vertexAIConfig);
  model = vertexAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      maxOutputTokens: 8192,
      temperature: 0.1,
      topP: 0.8,
    },
    systemInstruction:
      'You are a helpful assistant that can read web content using URL context tools.',
  });
} catch (initError) {
  console.error('Failed to initialize Vertex AI client:', initError);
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

    const { url, type = 'recipe' } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Generic content extraction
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

    // Add source URL to notes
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

async function extractWithVertexAI(
  url: string,
  type: string
): Promise<ExtractedContent | null> {
  try {
    if (!model) {
      console.error('Vertex AI model not initialized');
      return null;
    }

    const prompt = generateUrlPrompt(type, url);

    // Use URL context tool to allow the model to actually fetch the URL content
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: [{ urlContext: {} }],
      generationConfig: {
        maxOutputTokens: 8192,
        temperature: 0.1,
        topP: 0.8,
      },
    });

    const response_obj = await result.response;

    // Combine all text parts since response might be split
    const parts = response_obj.candidates?.[0]?.content?.parts || [];
    const responseText = parts
      .map((part: any) => part.text || '')
      .join('')
      .trim();

    // Check finish reason for recitation issues
    const candidate = response_obj.candidates?.[0];
    const finishReason = candidate?.finishReason;

    // Handle RECITATION finish reason (AI thinks it's copying copyrighted content)
    if (finishReason === 'RECITATION' || responseText.length < 50) {
      try {
        // Try multiple different prompts to avoid recitation - ALL IN FINNISH
        const workaroundPrompts = [
          // Strategy 1: Ask for interpretation/summary in Finnish
          `Analysoi ruokaohjeet sivustolta ${url} ja anna tulkintasi JSON-muodossa. Tiivistä keskeiset tiedot omin sanoin SUOMEKSI:
{
  "name": "ruoan nimi suomeksi",
  "ingredients": ["tiivistetty ainesosa 1", "tiivistetty ainesosa 2"],
  "steps": ["tiivistetty vaihe 1", "tiivistetty vaihe 2"],
  "category": "ruokalaji suomeksi"
}

TÄRKEÄÄ: Vastaa VAIN suomeksi, älä kopioi tekstiä suoraan vaan tulkitse omin sanoin.`,

          // Strategy 2: Ask for structured data extraction in Finnish
          `Pura ruokatiedot sivustolta ${url} ja järjestä ne tähän muotoon SUOMEKSI:
{
  "name": "ruoan nimi",
  "ingredients": ["ainesosa 1", "ainesosa 2"],
  "steps": ["vaihe 1", "vaihe 2"],
  "category": "ruokatyyppi"
}

Käytä vain suomen kieltä ja omin sanoin kerrottuna.`,

          // Strategy 3: Ask for recipe adaptation in Finnish
          `Sivuston ${url} reseptin pohjalta, luo yksinkertaistettu versio JSON-muodossa SUOMEKSI:
{
  "name": "yksinkertaistettu nimi",
  "ingredients": ["perusainesosa 1", "perusainesosa 2"],
  "steps": ["yksinkertaistettu vaihe 1", "yksinkertaistettu vaihe 2"],
  "category": "ruokalaji"
}

Vastaa VAIN suomen kielellä ja omin sanoin.`,
        ];

        // Try each prompt until one works
        for (let i = 0; i < workaroundPrompts.length; i++) {
          const prompt = workaroundPrompts[i];

          try {
            const retryResult = await model.generateContent({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              tools: [{ urlContext: {} }],
              generationConfig: {
                maxOutputTokens: 4096,
                temperature: 0.4 + i * 0.1, // Increase temperature with each attempt
                topP: 0.9,
              },
            });

            const retryResponse = await retryResult.response;
            const retryParts =
              retryResponse.candidates?.[0]?.content?.parts || [];
            const retryText = retryParts
              .map((part: any) => part.text || '')
              .join('')
              .trim();
            const retryFinishReason =
              retryResponse.candidates?.[0]?.finishReason;

            // Success if we get a complete response without recitation
            if (retryFinishReason !== 'RECITATION' && retryText.length > 50) {
              return parseAIResponse(retryText);
            }
          } catch {
            continue; // Try next strategy
          }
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

function parseAIResponse(responseText: string): ExtractedContent | null {
  try {
    // Clean the response in case there's extra text
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const jsonText = jsonMatch ? jsonMatch[0] : responseText;

    const extractedData = JSON.parse(jsonText.trim());

    if (extractedData.error) {
      return null;
    }

    // Validate that we have essential data
    if (!extractedData.name) {
      return null;
    }

    return extractedData;
  } catch (parseError) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Failed to parse AI response:', parseError, responseText);
    }
    return null;
  }
}

function generateUrlPrompt(type: string, url: string): string {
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

    default:
      return `
Extract the main content from: ${url}

Extract the content and provide the output as a JSON object:
{
  "name": "main title or heading",
  "ingredients": ["key element 1", "key element 2", ...],
  "steps": ["content section 1", "content section 2", ...],
  "category": "content type or category",
  "notes": "additional info or metadata"
}

IMPORTANT:
- Respond with ONLY clean JSON
- If no meaningful content found, respond: {"error": "Ei sisältöä löytynyt"}
- Use "ingredients" for lists or key concepts
- Use "steps" for main content sections
- No extra text

JSON:`;
  }
}
