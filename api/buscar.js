export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' })

  const { nome, tribunal } = req.body
  if (!nome || !tribunal) return res.status(400).json({ error: 'Nome e tribunal obrigatórios' })

  try {
    const resp = await fetch(`https://api-publica.datajud.cnj.jus.br/${tribunal}/_search`, {
      method: 'POST',
      headers: {
        'Authorization': `APIKey ${process.env.DATAJUD_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        size: 50,
        query: {
          bool: {
            should: [
              { match: { "partes.nome": { query: nome, operator: "and" } } },
              { match_phrase_prefix: { "partes.nome": nome } }
            ],
            minimum_should_match: 1
          }
        },
        sort: [{ "dataAjuizamento": { order: "desc" } }]
      })
    })

    const data = await resp.json()
    if (!resp.ok) return res.status(resp.status).json({ error: data.error?.reason || 'Erro na API' })
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
