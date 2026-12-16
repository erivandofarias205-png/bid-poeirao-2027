
const pdf = require('pdf-parse');

async function testar() {
  const url = 'https://futebolpaulista.com.br/Repositorio/Noticia/33717/33717_15122026192424_0.pdf';

  console.log('Baixando PDF oficial da FPF...');

  const resposta = await fetch(url);

  console.log('Status HTTP:', resposta.status);

  if (!resposta.ok) {
    throw new Error('Não foi possível baixar o PDF.');
  }

  const buffer = Buffer.from(await resposta.arrayBuffer());

  console.log('Tamanho do arquivo:', buffer.length);

  const dados = await pdf(buffer);

  console.log('Caracteres extraídos:', dados.text.length);
  console.log('\nINÍCIO DO DOCUMENTO:\n');
  require('fs').writeFileSync('copinha-extraido.txt', dados.text, 'utf8');
console.log('Arquivo copinha-extraido.txt criado com sucesso!');
}

testar().catch(erro => console.error('ERRO:', erro));
