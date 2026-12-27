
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

async function buscarTokenAtualizado() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error('Configuração do Supabase ausente na Vercel.');
  }

  const respostaBanco = await fetch(
    `${supabaseUrl}/rest/v1/tvfp_youtube_tokens?id=eq.1&select=refresh_token,channel_id,channel_name`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`
      }
    }
  );

  const registros = await respostaBanco.json();

  if (!respostaBanco.ok || !registros.length) {
    throw new Error('Autorização do YouTube não encontrada no Supabase.');
  }

  const refreshToken = registros[0].refresh_token;

  const respostaGoogle = await fetch(
    'https://oauth2.googleapis.com/token',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        client_id: process.env.YOUTUBE_CLIENT_ID,
        client_secret: process.env.YOUTUBE_CLIENT_SECRET,
        refresh_token: refreshToken,
        grant_type: 'refresh_token'
      })
    }
  );

  const dadosToken = await respostaGoogle.json();

  if (!respostaGoogle.ok) {
    throw new Error(
      'RENOVAÇÃO DO TOKEN | HTTP ' +
      respostaGoogle.status +
      ' | ' +
      (dadosToken.error || 'sem código') +
      ' | ' +
      (dadosToken.error_description ||
       'Não foi possível renovar o acesso.')
    );
  }

  if (!dadosToken.access_token) {
    throw new Error(
      'RENOVAÇÃO DO TOKEN | Token de acesso não retornado.'
    );
  }

  return {
    accessToken: dadosToken.access_token,
    canalId: registros[0].channel_id,
    canalNome: registros[0].channel_name
  };
}
async function youtubeGet(url, accessToken) {
  const resposta = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    const endpoint = new URL(url).pathname;
    const detalhe = dados.error?.errors?.[0];

    throw new Error(
      `${endpoint} | ${detalhe?.reason || 'sem código'} | ` +
      `${detalhe?.message || dados.error?.message || 'Erro desconhecido'}`
    );
  }

  return dados;
}

async function monitorarYoutube(req, res) {
  const conexao = await buscarTokenAtualizado();

  // Localiza as transmissões do canal autenticado.
  const urlTransmissoes = new URL(
    'https://www.googleapis.com/youtube/v3/liveBroadcasts'
  );

  urlTransmissoes.searchParams.set(
    'part',
    'snippet,status,statistics'
  );
  urlTransmissoes.searchParams.set('mine', 'true');
  urlTransmissoes.searchParams.set('maxResults', '50');

  const dadosTransmissoes = await youtubeGet(
    urlTransmissoes.toString(),
    conexao.accessToken
  );

  const transmissao = (dadosTransmissoes.items || []).find(
    item => item.status?.lifeCycleStatus === 'live'
  );

  if (!transmissao) {
    return res.status(200).json({
      sucesso: true,
      conectado: true,
      ao_vivo: false,
      canal: conexao.canalNome,
      mensagem: 'Nenhuma transmissão ao vivo encontrada neste canal.'
    });
  }

  const videoId = transmissao.id;
  const liveChatId = transmissao.snippet?.liveChatId || null;

  // Busca visualizações e curtidas do vídeo.
  const urlVideo = new URL(
    'https://www.googleapis.com/youtube/v3/videos'
  );

  urlVideo.searchParams.set('part', 'snippet,statistics');
  urlVideo.searchParams.set('id', videoId);

  const dadosVideo = await youtubeGet(
    urlVideo.toString(),
    conexao.accessToken
  );

  const video = dadosVideo.items?.[0];

  // Busca mensagens do chat, respeitando a paginação do YouTube.
  let mensagens = [];
  let proximoPageToken = null;
  let intervaloConsulta = 5000;

  if (liveChatId) {
    const urlChat = new URL(
      'https://www.googleapis.com/youtube/v3/liveChat/messages'
    );

    urlChat.searchParams.set('part', 'snippet,authorDetails');
    urlChat.searchParams.set('liveChatId', liveChatId);
    urlChat.searchParams.set('maxResults', '200');

    if (req.query?.pageToken) {
      urlChat.searchParams.set('pageToken', req.query.pageToken);
    }

    let dadosChat = null;

try {
  dadosChat = await youtubeGet(
    urlChat.toString(),
    conexao.accessToken
  );
} catch (erroChat) {
  console.error('Erro no chat:', erroChat.message);
  dadosChat = {
    items: [],
    erro: erroChat.message
  };
}
    
    mensagens = (dadosChat.items || []).map(item => ({
      id: item.id,
      autor: item.authorDetails?.displayName || 'Usuário',
      foto: item.authorDetails?.profileImageUrl || null,
      mensagem: item.snippet?.displayMessage || '',
      horario: item.snippet?.publishedAt || null,
      tipo: item.snippet?.type || 'textMessageEvent'
    }));

    proximoPageToken = dadosChat.nextPageToken || null;
    intervaloConsulta = dadosChat.pollingIntervalMillis || 5000;
  }

  return res.status(200).json({
    sucesso: true,
    conectado: true,
    ao_vivo: true,
    canal: conexao.canalNome,
    canal_id: conexao.canalId,
    transmissao: {
      id: videoId,
      titulo: video?.snippet?.title || transmissao.snippet?.title || '',
      inicio: transmissao.snippet?.actualStartTime || null,
      espectadores: transmissao.statistics?.concurrentViewers
        ? Number(transmissao.statistics.concurrentViewers)
        : null,
      visualizacoes: video?.statistics?.viewCount
        ? Number(video.statistics.viewCount)
        : null,
      curtidas: video?.statistics?.likeCount
        ? Number(video.statistics.likeCount)
        : null
    },
    chat: {
      disponivel: Boolean(liveChatId),
      mensagens,
      proximo_page_token: proximoPageToken,
      intervalo_consulta_ms: intervaloConsulta
    }
  });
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

    // MONITOR DA TRANSMISSÃO DO YOUTUBE
    if (acao === 'monitor-youtube') {
      return await monitorarYoutube(req, res);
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
