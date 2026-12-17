export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' })

  const { cpf } = req.body
  if (!cpf) return res.status(400).json({ error: 'CPF obrigatório' })

  const cpfLimpo = cpf.replace(/\D/g, '')

  try {
    const resp = await fetch(`https://api.buscaprocessos.app.br/v1/processos?cpf_cnpj=${cpfLimpo}`, {
      method: 'GET',
      headers: {
        'x-api-key': process.env.BUSCAPROCESSOS_KEY,
        'Accept': 'application/json'
      }
    })

    const data = await resp.json()
    if (!resp.ok) return res.status(resp.status).json({ error: data.error?.message || 'Erro na API' })
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
