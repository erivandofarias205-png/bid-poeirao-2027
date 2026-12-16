
const pdf = require('pdf-parse');

async function testar() {
  const url = 'https://futebolpaulista.com.br/Repositorio/Noticia/33717/33717_15122026192424_0.pdf';

  const resposta = await fetch(url);

  if (!resposta.ok) {
    throw new Error(`Erro ao baixar PDF: HTTP ${resposta.status}`);
  }

  const buffer = Buffer.from(await resposta.arrayBuffer());
  const dados = await pdf(buffer);

  console.log(dados.text.slice(0, 12000));
}

testar().catch(console.error);
