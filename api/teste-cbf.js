
const brasileirao = require('campeonato-brasileiro-api');
const crypto = require('crypto');

const REDIRECT_URI =
  'https://bidgeralfutebolamador.vercel.app/api/teste-cbf';

function criarState() {
  const momento = Date.now().toString();
  const assinatura = crypto
    .createHmac('sha256', process.env.YOUTUBE_CLIENT_SECRET)
    .update(momento)
    .digest('hex');

  return `${momento}.${assinatura}`;
}

function validarState(state) {
  if (!state || !process.env.YOUTUBE_CLIENT_SECRET) return false;

  const partes = state.split('.');
  if (partes.length !== 2) return false;

  const [momento, assinatura] = partes;

  if (!/^\d+$/.test(momento)) return false;
  if (Date.now() - Number(momento) > 10 * 60 * 1000) return false;

  const esperada = crypto
    .createHmac('sha256', process.env.YOUTUBE_CLIENT_SECRET)
    .update(momento)
    .digest('hex');

  const a = Buffer.from(assinatura, 'hex');
  const b = Buffer.from(esperada, 'hex');

  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const acao = req.query?.acao;
  const codigo = req.query?.code;
  const state = req.query?.state;

  try {
    if (
      !process.env.YOUTUBE_CLIENT_ID ||
      !process.env.YOUTUBE_CLIENT_SECRET
    ) {
      return res.status(500).json({
        sucesso: false,
        erro: 'Configure YOUTUBE_CLIENT_ID e YOUTUBE_CLIENT_SECRET na Vercel.'
      });
    }

    // INICIAR AUTORIZAÇÃO DO YOUTUBE
    if (acao === 'autorizar-youtube') {
      const parametros = new URLSearchParams({
        client_id: process.env.YOUTUBE_CLIENT_ID,
        redirect_uri: REDIRECT_URI,
        response_type: 'code',
        scope: 'https://www.googleapis.com/auth/youtube.readonly',
        access_type: 'offline',
        prompt: 'consent',
        state: criarState()
      });

      return res.redirect(
        `https://accounts.google.com/o/oauth2/v2/auth?${parametros}`
      );
    }

    
    // RECEBER RETORNO DO GOOGLE
    if (codigo) {
      if (!validarState(state)) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Autorização inválida ou expirada. Inicie novamente.'
        });
      }

      const respostaToken = await fetch(
        'https://oauth2.googleapis.com/token',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            code: codigo,
            client_id: process.env.YOUTUBE_CLIENT_ID,
            client_secret: process.env.YOUTUBE_CLIENT_SECRET,
            redirect_uri: REDIRECT_URI,
            grant_type: 'authorization_code'
          })
        }
      );

      const tokens = await respostaToken.json();

      if (!respostaToken.ok) {
        return res.status(400).json({
          sucesso: false,
          erro: 'O Google não autorizou a conexão.',
          detalhes: tokens.error_description || tokens.error
        });
      }

      if (!tokens.refresh_token) {
        return res.status(400).json({
          sucesso: false,
          erro: 'O Google não enviou o token de atualização. Revogue a autorização anterior e tente novamente.'
        });
      }

      const respostaCanal = await fetch(
        'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
        {
          headers: {
            Authorization: `Bearer ${tokens.access_token}`
          }
        }
      );

      const dadosCanal = await respostaCanal.json();

      if (!respostaCanal.ok || !dadosCanal.items?.length) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Não foi possível identificar o canal autorizado.',
          detalhes: dadosCanal.error?.message || null
        });
      }

      const canal = dadosCanal.items[0];

      const respostaSupabase = await fetch(
        `${process.env.SUPABASE_URL}/rest/v1/tvfp_youtube_tokens`,
        {
          method: 'POST',
          headers: {
            apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal'
          },
          body: JSON.stringify({
            id: 1,
            refresh_token: tokens.refresh_token,
            channel_id: canal.id,
            channel_name: canal.snippet.title,
            updated_at: new Date().toISOString()
          })
        }
      );

      if (!respostaSupabase.ok) {
        console.error(
          'Erro ao salvar autorização no Supabase:',
          await respostaSupabase.text()
        );

        return res.status(500).json({
          sucesso: false,
          erro: 'O canal foi autorizado, mas não foi possível salvar a conexão no banco de dados.'
        });
      }

      return res.status(200).json({
        sucesso: true,
        mensagem: 'Canal YouTube conectado e autorização salva com segurança.',
        canal: canal.snippet.title,
        canal_id: canal.id
      });
    }

    // MANTER CONSULTA DA SÉRIE C
    const dados = await brasileirao.getStandings('c');

    return res.status(200).json({
      sucesso: true,
      fonte: 'GE Globo',
      competicao: dados.competition,
      tabelas: dados.tables,
      total_equipes: (dados.tables || []).reduce(
        (total, tabela) => total + (tabela.entries || []).length,
        0
      )
    });

  } catch (erro) {
    console.error('Erro na API teste-cbf:', erro);

    return res.status(502).json({
      sucesso: false,
      erro: erro.message,
      codigo: erro.code || null
    });
  }
};
