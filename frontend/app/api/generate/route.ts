import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

const anthropic = new Anthropic();

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'ANTHROPIC_API_KEY non configurée côté serveur.' }, { status: 500 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.topic?.trim()) {
    return Response.json({ error: 'Le sujet (topic) est requis.' }, { status: 400 });
  }

  const { topic, type, intention, tone, brandName, handle } = body;
  const isThread = (type as string)?.toLowerCase().includes('thread');
  const maxChars = isThread ? 2800 : 280;

  const systemPrompt = `Tu es un expert en content marketing pour X/Twitter, spécialisé dans la création de contenus viraux pour les marques africaines et internationales.
Tu génères du contenu percutant, authentique et optimisé pour l'engagement maximum.
Contrainte stricte : chaque variante doit faire au maximum ${maxChars} caractères (espaces inclus).
Ne dépasse jamais cette limite.`;

  const userPrompt = `Génère 3 variantes distinctes de contenu X/Twitter pour la marque suivante.

Marque : ${brandName ?? 'My Brand'} (${handle ?? '@mybrand'})
Type de contenu : ${type ?? 'Post'}
Intention marketing : ${intention ?? 'Engagement'}
Ton : ${tone ?? 'Bold'}
Sujet / idée : ${topic}

Chaque variante doit avoir une approche différente (accroche, angle narratif, structure) tout en restant sur le même sujet.
Utilise des emojis si c'est cohérent avec le ton. Inclus des hashtags pertinents à la fin si approprié.

Réponds UNIQUEMENT avec ce format exact, sans texte avant ou après :
<variant_a>
[contenu variante A]
</variant_a>
<variant_b>
[contenu variante B]
</variant_b>
<variant_c>
[contenu variante C]
</variant_c>`;

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      try {
        const stream = anthropic.messages.stream({
          model: 'claude-sonnet-4-6',
          max_tokens: 1500,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }],
        });

        for await (const event of stream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        controller.enqueue(encoder.encode(`\n__ERROR__:${message}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache, no-store',
      'X-Accel-Buffering': 'no',
    },
  });
}
