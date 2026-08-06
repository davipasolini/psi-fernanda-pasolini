// Função serverless (Vercel). A chave da OpenAI fica em uma variável de ambiente
// no painel do Vercel (OPENAI_API_KEY), nunca exposta no navegador.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido." });
  }

  const { action, tema, tom, formato } = req.body || {};

  if (!tema || !action) {
    return res.status(400).json({ error: "Dados incompletos." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Chave da OpenAI não configurada no servidor." });
  }

  try {
    if (action === "ideas") {
      const prompt = `Você é uma assistente de conteúdo para uma psicóloga que posta no Instagram.
Tema do post: ${tema}
Tom desejado: ${tom}
Formato: ${formato}

Gere:
1) Uma legenda pronta para o Instagram (com quebras de linha, sem hashtags no meio do texto)
2) Ao final, uma lista de 8 hashtags relevantes em português
3) Uma sugestão de call-to-action final (ex: pergunta para engajamento)

Escreva em português do Brasil, respeitando ética profissional (sem prometer diagnóstico ou tratamento à distância).`;

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.8
        })
      });

      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({ error: data.error?.message || "Erro na OpenAI." });
      }

      const text = data.choices[0].message.content;
      return res.status(200).json({ text });
    }

    if (action === "image") {
      const imagePrompt = `Ilustração digital minimalista e acolhedora para post de Instagram sobre psicologia.
Tema: ${tema}. Tom: ${tom}. Sem texto ou letras na imagem. Paleta suave, terrosa, cores calmas (verde sálvia, terracota, areia).
Estilo editorial, formas orgânicas, sem rostos realistas, formato quadrado.`;

      const response = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-image-1",
          prompt: imagePrompt,
          size: "1024x1024"
        })
      });

      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({ error: data.error?.message || "Erro na OpenAI." });
      }

      const image = data.data[0].b64_json;
      return res.status(200).json({ image });
    }

    return res.status(400).json({ error: "Ação desconhecida." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro interno." });
  }
}
