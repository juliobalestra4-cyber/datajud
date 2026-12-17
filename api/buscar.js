export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' })

  const { nome, tribunal } = req.body
  if (!nome || !tribunal) return res.status(400).json({ error: 'Nome e tribunal obrigatórios' })

  const nomeUpper = nome.toUpperCase()

  const queries = [
    {
      size: 50,
      query: {
        nested: {
          path: "partes",
          query: { match: { "partes.nome": { query: nomeUpper, operator: "and" } } },
          inner_hits: {}
        }
      },
      sort: [{ "dataAjuizamento": { order: "desc" } }]
    },
    {
      size: 50,
      query: { match: { "partes.nome": { query: nomeUpper, operator: "and" } } },
      sort: [{ "dataAjuizamento": { order: "desc" } }]
    },
    {
      size: 50,
      query: { query_string: { query: `*${nomeUpper}*`, fields: ["partes.nome"] } },
      sort: [{ "dataAjuizamento": { order: "desc" } }]
    }
  ]

  const headers = {
    'Authorization': `APIKey ${process.env.DATAJUD_KEY}`,
    'Content-Type': 'application/json'
  }
  const url = `https://api-publica.datajud.cnj.jus.br/${tribunal}/_search`

  for (const q of queries) {
    try {
      const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(q) })
      const data = await resp.json()
      if (resp.ok && data.hits?.total?.value > 0) return res.status(200).json(data)
    } catch (e) {}
  }

  return res.status(200).json({ hits: { total: { value: 0 }, hits: [] } })
}
