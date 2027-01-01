
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (!['GET', 'POST'].includes(req.method)) {
  return res.status(405).json({
    sucesso: false,
    erro: 'Método não permitido. Utilize GET ou POST.'
  });
}

  const competicao = String(req.query.competicao || 'todas').toLowerCase();
  const rodada = req.query.rodada
  ? String(req.query.rodada)
  : '';
const fase = String(req.query.fase || 'final').toLowerCase();
  const ligaNacoes = String(req.query.liga || 'A')
  .trim()
  .toUpperCase();

if (!['A', 'B', 'C', 'D'].includes(ligaNacoes)) {
  return res.status(400).json({
    sucesso: false,
    erro: 'Liga inválida. Informe A, B, C ou D.'
  });
}
  
 
const permitidas = [
  'brasileirao-a',
  'brasileirao-b',
  'brasileirao-c',
  'brasileirao-d',
  'champions',
  'europa',
  'conference',
  'copa-do-brasil',
  'liga-das-nacoes',
  'amistosos',
  'libertadores',
  'sul-americana',
  'premier-league',
  'la-liga',
  'serie-a-italia',
  'bundesliga',
  'ligue-1',
  'cearense',
  'paulista',
  'carioca',
  'mineiro',
  'gaucho',
  'pernambucano',
  'baiano',
  'copa-do-mundo',
  'copinha'
];


  const host = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : `${req.headers['x-forwarded-proto'] || 'https'}://${req.headers.host}`;

  async function consultarFotoSalva(competicao, jogadorNome) {
    const url = process.env.SUPABASE_URL;
    const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !chave) {
      throw new Error('Conexão Supabase não configurada.');
    }

    const consulta = new URL(
      `${url}/rest/v1/fotos_artilheiros`
    );

    consulta.searchParams.set('competicao', `eq.${competicao}`);
    consulta.searchParams.set('jogador_nome', `eq.${jogadorNome}`);
    consulta.searchParams.set('select', 'jogador_id,foto_url');
    consulta.searchParams.set('limit', '1');

    const resposta = await fetch(consulta.toString(), {
      headers: {
        apikey: chave,
        Authorization: `Bearer ${chave}`
      }
    });

    if (!resposta.ok) {
      throw new Error('Erro ao consultar fotos no Supabase.');
    }

    const dados = await resposta.json();
    return dados[0] || null;
  }

  async function salvarFoto(competicao, jogadorNome, jogadorId, fotoUrl) {
    const url = process.env.SUPABASE_URL;
    const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const resposta = await fetch(
      `${url}/rest/v1/fotos_artilheiros?on_conflict=competicao,jogador_nome`,
      {
        method: 'POST',
        headers: {
          apikey: chave,
          Authorization: `Bearer ${chave}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          competicao,
          jogador_nome: jogadorNome,
          jogador_id: jogadorId || null,
          foto_url: fotoUrl
        })
      }
    );

    if (!resposta.ok) {
      throw new Error('Erro ao salvar foto no Supabase.');
    }
  }

  async function consultarAPI(caminho) {
    const resposta = await fetch(`${host}${caminho}`);
    const texto = await resposta.text();

    let dados;

    try {
      dados = JSON.parse(texto);
    } catch {
      throw new Error(`Resposta inválida: ${caminho}`);
    }

    if (!resposta.ok || dados.sucesso === false) {
      throw new Error(dados.erro || `Falha em ${caminho}`);
    }

    return dados;
  }

 async function consultarArtilharia(chave) {
    
     const competicoes = {
       'serie-a': {
  nome: 'Brasileirão Série A',
  url: 'https://ge.globo.com/futebol/brasileirao-serie-a/'
},
      'serie-b': {
        nome: 'Brasileirão Série B',
        url: 'https://ge.globo.com/futebol/brasileirao-serie-b/'
      },
      'serie-c': {
        nome: 'Brasileirão Série C',
        url: 'https://ge.globo.com/futebol/brasileirao-serie-c/'
      },
      'serie-d': {
        nome: 'Brasileirão Série D',
        url: 'https://ge.globo.com/futebol/brasileirao-serie-d/'
      },
      'copa-do-brasil': {
        nome: 'Copa do Brasil',
        url: 'https://ge.globo.com/futebol/copa-do-brasil/'
      },
      'libertadores': {
        nome: 'Libertadores',
        url: 'https://ge.globo.com/futebol/libertadores/'
      },
      'sul-americana': {
        nome: 'Sul-Americana',
        url: 'https://ge.globo.com/futebol/copa-sul-americana/'
      },
      'champions': {
        nome: 'Champions League',
        url: 'https://ge.globo.com/futebol/futebol-internacional/liga-dos-campeoes/'
      },
      'europa': {
  nome: 'Europa League',
  url: 'https://ge.globo.com/futebol/futebol-internacional/liga-europa/'
},
'premier-league': {
  nome: 'Premier League',
  url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-ingles/'
},
'la-liga': {
  nome: 'La Liga',
  url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-espanhol/'
},
'serie-a-italia': {
  nome: 'Campeonato Italiano',
  url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-italiano/'
},
'bundesliga': {
  nome: 'Bundesliga',
  url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-alemao/'
},
'ligue-1': {
  nome: 'Campeonato Francês',
  url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-frances/'
},
'copa-do-mundo': {
  nome: 'Copa do Mundo',
  url: 'https://ge.globo.com/futebol/copa-do-mundo/'
},
'copinha': {
  nome: 'Copinha',
  url: 'https://ge.globo.com/futebol/copa-sp-de-futebol-junior/'
},
...paginasEstaduais,
     };

    if (chave === 'champions') {
      const url = new URL(
        'https://compstats.uefa.com/v2/player-ranking'
      );

      url.searchParams.set('competitionId', '1');
      url.searchParams.set('limit', '100');
      url.searchParams.set('offset', '0');
      url.searchParams.set('optionalFields', 'PLAYER,TEAM');
      url.searchParams.set('order', 'DESC');
      url.searchParams.set('phase', 'TOURNAMENT');
      url.searchParams.set('seasonYear', '2027');
      url.searchParams.set(
        'stats',
        'goals,goals_scored_with_right,goals_scored_with_left,goals_scored_head,goals_scored_other,goals_scored_inside_penalty_area,goals_scored_outside_penalty_area,penalty_scored,matches_appearance'
      );

      const resposta = await fetch(url.toString(), {
        headers: {
          'User-Agent': 'Mozilla/5.0',
          'Accept': 'application/json'
        }
      });

      if (!resposta.ok) {
        throw new Error(`UEFA respondeu com status ${resposta.status}`);
      }

      const dados = await resposta.json();

      const artilheiros = (Array.isArray(dados) ? dados : [])
        .map(item => {
          const estatistica = nome =>
            Number(
              item.statistics?.find(s => s.name === nome)?.value || 0
            );

          return {
            nome: item.player?.internationalName || '',
            clube: item.team?.translations?.displayName?.PT ||
              item.team?.internationalName || '',
            gols: estatistica('goals'),
            foto: item.player?.imageUrl || '',
            escudo: item.team?.logoUrl || '',
            posicao: '',
            participacoes: estatistica('matches_appearance'),
            gols_penalti: estatistica('penalty_scored')
          };
        })
        .filter(jogador => jogador.nome)
        .sort((a, b) => b.gols - a.gols);

      return {
        chave,
        competicao: 'Champions League',
        temporada: '2026/2027',
        fonte: 'UEFA',
        total: artilheiros.length,
        artilheiros,
        atualizado_em: new Date().toISOString()
      };
    }

    if (chave === 'europa') {
      const url = new URL(
        'https://compstats.uefa.com/v2/player-ranking'
      );

      url.searchParams.set('competitionId', '14');
      url.searchParams.set('limit', '100');
      url.searchParams.set('offset', '0');
      url.searchParams.set('optionalFields', 'PLAYER,TEAM');
      url.searchParams.set('order', 'DESC');
      url.searchParams.set('phase', 'TOURNAMENT');
      url.searchParams.set('seasonYear', '2027');
      url.searchParams.set(
        'stats',
        'goals,goals_scored_with_right,goals_scored_with_left,goals_scored_head,goals_scored_other,goals_scored_inside_penalty_area,goals_scored_outside_penalty_area,penalty_scored,matches_appearance'
      );

      const resposta = await fetch(url.toString(), {
        headers: {
          'User-Agent': 'Mozilla/5.0',
          'Accept': 'application/json'
        }
      });

      if (!resposta.ok) {
        throw new Error(`UEFA respondeu com status ${resposta.status}`);
      }

      const dados = await resposta.json();

      const artilheiros = (Array.isArray(dados) ? dados : [])
        .map(item => {
          const estatistica = nome =>
            Number(
              item.statistics?.find(s => s.name === nome)?.value || 0
            );

          return {
            nome: item.player?.internationalName || '',
            clube: item.team?.translations?.displayName?.PT ||
              item.team?.internationalName || '',
            gols: estatistica('goals'),
            foto: item.player?.imageUrl || '',
            escudo: item.team?.logoUrl || '',
            posicao: '',
            participacoes: estatistica('matches_appearance'),
            gols_penalti: estatistica('penalty_scored')
          };
        })
        .filter(jogador => jogador.nome)
        .sort((a, b) => b.gols - a.gols);

      return {
        chave,
        competicao: 'Europa League',
        temporada: '2026/2027',
        fonte: 'UEFA',
        total: artilheiros.length,
        artilheiros,
        atualizado_em: new Date().toISOString()
      };
    }

if (chave === 'conference') {
  const url = new URL(
    'https://compstats.uefa.com/v2/player-ranking'
  );

  url.searchParams.set('competitionId', '2019');
  url.searchParams.set('limit', '100');
  url.searchParams.set('offset', '0');
  url.searchParams.set('optionalFields', 'PLAYER,TEAM');
  url.searchParams.set('order', 'DESC');
  url.searchParams.set('phase', 'TOURNAMENT');
  url.searchParams.set('seasonYear', '2027');
  url.searchParams.set(
    'stats',
    'goals,penalty_scored,matches_appearance'
  );

  const resposta = await fetch(url.toString(), {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json'
    }
  });

  if (!resposta.ok) {
    throw new Error(
      `UEFA Conference respondeu com status ${resposta.status}`
    );
  }

  const dados = await resposta.json();

  const artilheiros = (Array.isArray(dados) ? dados : [])
    .map((item, indice) => {
      const estatistica = nome =>
        Number(
          item.statistics?.find(s => s.name === nome)?.value || 0
        );

      return {
        nome: item.player?.internationalName || '',
        clube: item.team?.translations?.displayName?.PT ||
          item.team?.internationalName || '',
        gols: estatistica('goals'),
        foto: item.player?.imageUrl || '',
        escudo: item.team?.logoUrl || '',
        posicao: String(indice + 1),
        participacoes: estatistica('matches_appearance'),
        gols_penalti: estatistica('penalty_scored')
      };
    })
    .filter(jogador => jogador.nome)
    .sort((a, b) => b.gols - a.gols);

  return {
    chave,
    competicao: 'Conference League',
    temporada: '2026/2027',
    fonte: 'UEFA',
    total: artilheiros.length,
    artilheiros,
    atualizado_em: new Date().toISOString()
  };
}
    if (chave === 'serie-c' || chave === 'serie-d') {
      const apiKey = process.env.API_FOOTBALL_KEY;

      if (!apiKey) {
        throw new Error('Variável API_FOOTBALL_KEY não encontrada na Vercel.');
      }

      const temporada = new Date().getFullYear();
      const serie = chave === 'serie-c' ? 'C' : 'D';

      const consultarFootball = async (endpoint) => {
        const resposta = await fetch(
          `https://v3.football.api-sports.io/${endpoint}`,
          {
            headers: {
              'x-apisports-key': apiKey
            }
          }
        );

        const dados = await resposta.json();

        if (!resposta.ok || (dados.errors &&
            Object.keys(dados.errors).length > 0)) {
          throw new Error(
            JSON.stringify(dados.errors || `HTTP ${resposta.status}`)
          );
        }

        return dados.response || [];
      };

      const ligas = await consultarFootball(
        `leagues?country=Brazil&season=${temporada}`
      );

      const ligaEncontrada = ligas.find(item =>
        new RegExp(`serie\\s*${serie}\\b`, 'i').test(
          item.league?.name || ''
        )
      );

      if (!ligaEncontrada) {
        throw new Error(
          `Série ${serie} não encontrada na API-Football para ${temporada}.`
        );
      }

      const cobertura = ligaEncontrada.seasons?.find(
        item => Number(item.year) === temporada
      )?.coverage || ligaEncontrada.coverage;

      if (!cobertura?.top_scorers) {
        throw new Error(
          `A API-Football não confirmou cobertura de artilharia para Série ${serie} em ${temporada}.`
        );
      }

      const ligaId = ligaEncontrada.league.id;

      const dadosArtilharia = await consultarFootball(
        `players/topscorers?league=${ligaId}&season=${temporada}`
      );

      const artilheiros = dadosArtilharia.map((item, indice) => {
        const estatistica = item.statistics?.[0] || {};
        const jogador = item.player || {};
        const clube = estatistica.team || {};

        return {
          nome: jogador.name || '',
          gols: Number(estatistica.goals?.total || 0),
          clube: clube.name || '',
          posicao: String(indice + 1),
          foto: jogador.photo ||
            (jogador.id
              ? `https://media.api-sports.io/football/players/${jogador.id}.png`
              : ''),
          escudo: clube.logo || '',
          participacoes: Number(estatistica.games?.appearences || 0),
          gols_penalti: Number(estatistica.penalty?.scored || 0)
        };
      }).filter(jogador => jogador.nome);

      return {
        chave,
        competicao: `Brasileirão Série ${serie}`,
        temporada: String(temporada),
        fonte: 'API-Football',
        total: artilheiros.length,
        artilheiros,
        atualizado_em: new Date().toISOString()
      };
    }

if (chave === 'premier-league') {
  const url = new URL(
    'https://sdp-prem-prod.premier-league-prod.pulselive.com/api/v3/competitions/8/seasons/2026/players/stats/leaderboard'
  );

  url.searchParams.set('_sort', 'goals:desc');
  url.searchParams.set('_limit', '100');

  const resposta = await fetch(url.toString(), {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json'
    }
  });

  if (!resposta.ok) {
    throw new Error(
      `Premier League respondeu com HTTP ${resposta.status}`
    );
  }

  const dados = await resposta.json();

  const artilheiros = (dados.data || [])
    .map((item, indice) => ({
      nome: item.playerMetadata?.name || '',
      clube: item.playerMetadata?.currentTeam?.name || '',
      gols: Number(item.stats?.goals || 0),
      foto: item.playerMetadata?.id
  ? `https://resources.premierleague.com/premierleague25/photos/players/110x140/${item.playerMetadata.id}.png`
  : '',
escudo: item.playerMetadata?.currentTeam?.id
  ? `https://resources.premierleague.com/premierleague25/badges/${item.playerMetadata.currentTeam.id}.svg`
  : '',
      posicao: String(indice + 1),
      participacoes: Number(item.stats?.gamesPlayed || 0),
      gols_penalti: Number(item.stats?.penaltyGoals || 0)
    }))
    .filter(jogador => jogador.nome)
    .sort((a, b) => b.gols - a.gols);

  return {
    chave,
    competicao: 'Premier League',
    temporada: '2026/2027',
    fonte: 'Premier League',
    total: artilheiros.length,
    artilheiros,
    debug_primeiro: dados.data?.[0] || null,
    atualizado_em: new Date().toISOString()
  };
}

    const config = competicoes[chave];
   

// La Liga, Italiano, Bundesliga e Francês
// utilizam o leitor de artilharia do GE Globo abaixo.

    if (!config) {
      throw new Error(`Artilharia não cadastrada: ${chave}`);
    }

    const resposta = await fetch(config.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });

    if (!resposta.ok) {
      throw new Error(`GE respondeu com HTTP ${resposta.status}.`);
    }

    const html = await resposta.text();

console.log('[DEBUG HTML ARTILHARIA REAL]', {
  sectionArtilharia: (
    html.match(/<section[^>]*artilharia-wrapper/gi) || []
  ).length,

  rankingItem: (
    html.match(/ranking-item-wrapper/gi) || []
  ).length,

  jogadorNome: (
    html.match(/jogador-nome/gi) || []
  ).length,

  rankingHeader: (
    html.match(/ranking-header/gi) || []
  ).length,

  ocorrenciasArtilharia: (
    html.match(/artilharia/gi) || []
  ).length
});

   console.log('[DEBUG ARTILHARIA GE]', {
  competicao: config.nome,
  tamanhoHTML: html.length,
  wrapper: html.includes('artilharia-wrapper'),
  ranking: html.includes('ranking-item-wrapper'),
  scriptReact: /id=["']scriptReact["']/.test(html),
  termoArtilharia: /artilharia|artilheiro|top.?scorer/i.test(html)
});
  const indiceWrapper = html.indexOf('artilharia-wrapper');

const trechoWrapper = indiceWrapper >= 0
  ? html.slice(indiceWrapper, indiceWrapper + 5000)
  : '';

const classesGE = [
  ...new Set(
    [...trechoWrapper.matchAll(/class=["']([^"']+)["']/g)]
      .flatMap(item => item[1].split(/\s+/))
  )
];

const scriptArt = [
  ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
].find(item => /\bid=["']scriptReact["']/.test(item[1]));

console.log('[DEBUG SCRIPTS GE]',
  [...html.matchAll(/<script\b([^>]*)>/gi)]
    .map(item => item[1])
    .filter(Boolean)
);
const scriptsJsonGE = [
  ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
]
  .filter(item => /type=["']application\/json["']/i.test(item[1]))
  .map(item => ({
    atributos: item[1],
    tamanho: item[2].length,
    conteudo: item[2].slice(0, 2000)
  }));

console.log('[DEBUG JSON GE]', scriptsJsonGE);
   const tabelaContextMatch = html.match(
  /<script\b[^>]*id=["']tabela-context["'][^>]*>([\s\S]*?)<\/script>/i
);

if (tabelaContextMatch) {
  try {
    const contexto = JSON.parse(tabelaContextMatch[1]);

    console.log('[DEBUG TABELA CONTEXT CHAVES]', Object.keys(contexto));

    console.log('[DEBUG TABELA CONTEXT REQUISICOES]',
      Object.entries(contexto)
        .filter(([key, value]) =>
          value && typeof value === 'object' &&
          ('status' in value || 'body' in value)
        )
        .map(([key, value]) => ({
          chave: key,
          status: value.status,
          bodyKeys: Object.keys(value.body || {})
        }))
    );

    console.log('[DEBUG STANDINGS CHAVES]',
      Object.keys(contexto.getStandingData?.body?.standings || {})
    );

  } catch (erro) {
    console.error('[ERRO TABELA CONTEXT]', erro.message);
  }
}
console.log('[DEBUG ESTRUTURA ARTILHARIA]', {
  classesEncontradas: classesGE,
  variaveisScript: scriptArt
    ? [...scriptArt[2].matchAll(/\bconst\s+([A-Za-z_$][\w$]*)\s*=/g)]
        .map(item => item[1])
    : [],
  trecho: trechoWrapper.slice(0, 1500)
});

const ocorrenciasWrapper = [
  ...html.matchAll(/artilharia-wrapper/gi)
].map(item => ({
  indice: item.index,
  trecho: html.slice(
    Math.max(0, item.index - 200),
    Math.min(html.length, item.index + 800)
  )
}));

console.log('[DEBUG OCORRENCIAS ARTILHARIA]', {
  total: ocorrenciasWrapper.length,
  ocorrencias: ocorrenciasWrapper.slice(0, 15)
});

const termosScript = [
  'artilharia',
  'artilheiro',
  'artilheiros',
  'goleadores',
  'ranking',
  'gols'
];

const diagnosticoScript = {};

for (const termo of termosScript) {
  const regex = new RegExp(termo, 'gi');

  diagnosticoScript[termo] = scriptArt?.[2]
    ? [...scriptArt[2].matchAll(regex)]
        .slice(0, 5)
        .map(item => ({
          indice: item.index,
          trecho: scriptArt[2].slice(
            Math.max(0, item.index - 150),
            item.index + 350
          )
        }))
    : [];
}

console.log('[DEBUG SCRIPT ARTILHARIA]', diagnosticoScript);

 
   const bloco = html.match(
      /<section class="artilharia-wrapper">([\s\S]*?)<\/section>/
    );

    if (!bloco) {
  console.warn('[GE SEM ARTILHARIA]', config.nome);

  return {
    chave,
    competicao: config.nome,
    fonte: 'GE Globo',
    total: 0,
    artilheiros: [],
    sem_dados: true,
    mensagem: 'Artilharia indisponível nesta competição.',
    atualizado_em: new Date().toISOString()
  };
}

    const limpar = texto => texto
      .replace(/<[^>]*>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&nbsp;/g, ' ')
      .trim();

    const itens = bloco[1]
      .split('class="ranking-item-wrapper"')
      .slice(1);

    const artilheiros = [];

    for (const item of itens) {
      const nome = item.match(
        /class="jogador-nome">([\s\S]*?)<\/div>/
      )?.[1];

      const clube = item.match(
        /class="jogador-escudo">\s*<img[^>]*alt="([^"]+)"/
      )?.[1];

      const gols = item.match(
        /class="jogador-gols">\s*(\d+)/
      )?.[1];

      const blocoFoto = item.match(
  /class="jogador-foto"[\s\S]*?<img\b[^>]*>/i
)?.[0] || '';

const foto = Array.from(
  blocoFoto.matchAll(/\b(?:src|data-src|data-original|data-lazy-src)=["']([^"']*)["']/gi)
).map(match => match[1]).find(Boolean) || '';

      const posicao = item.match(
        /class="jogador-posicao">([\s\S]*?)<\/div>/
      )?.[1];

     const blocoEscudo = item.match(
  /class="jogador-escudo"[\s\S]*?<img\b[^>]*>/i
)?.[0] || '';

const escudo = Array.from(
  blocoEscudo.matchAll(/\b(?:src|data-src|data-original|data-lazy-src)=["']([^"']*)["']/gi)
).map(match => match[1]).find(Boolean) || '';

      if (nome && clube && gols) {
        artilheiros.push({
          nome: limpar(nome),
          clube: limpar(clube),
          gols: Number(gols),
          foto: foto || '',
          escudo: escudo || '',
          posicao: limpar(posicao || '')
        });
      }
    }

    return {
      chave,
      competicao: config.nome,
      fonte: 'GE Globo',
      total: artilheiros.length,
      artilheiros,
      atualizado_em: new Date().toISOString()
    };
  }
  const paginasConmebol = {
  'libertadores': {
    nome: 'CONMEBOL Libertadores',
    url: 'https://ge.globo.com/futebol/libertadores/'
  },
  'sul-americana': {
    nome: 'Copa Sul-Americana',
    url: 'https://ge.globo.com/futebol/copa-sul-americana/'
  },
  'copa-do-mundo': {
    nome: 'Copa do Mundo',
    url: 'https://ge.globo.com/futebol/copa-do-mundo/'
  },
  'copinha': {
    nome: 'Copinha - Copa São Paulo de Futebol Júnior',
    url: 'https://ge.globo.com/futebol/copa-sp-de-futebol-junior/'
  }
};
  const paginasEstaduais = {
  'cearense': {
    nome: 'Campeonato Cearense',
    url: 'https://ge.globo.com/ce/futebol/campeonato-cearense/'
  },
  'paulista': {
    nome: 'Campeonato Paulista',
    url: 'https://ge.globo.com/sp/futebol/campeonato-paulista/'
  },
  'carioca': {
    nome: 'Campeonato Carioca',
    url: 'https://ge.globo.com/rj/futebol/campeonato-carioca/'
  },
  'mineiro': {
    nome: 'Campeonato Mineiro',
    url: 'https://ge.globo.com/mg/futebol/campeonato-mineiro/'
  },
  'gaucho': {
    nome: 'Campeonato Gaúcho',
    url: 'https://ge.globo.com/rs/futebol/campeonato-gaucho/'
  },
  'pernambucano': {
    nome: 'Campeonato Pernambucano',
    url: 'https://ge.globo.com/pe/futebol/campeonato-pernambucano/'
  },
  'baiano': {
    nome: 'Campeonato Baiano',
    url: 'https://ge.globo.com/ba/futebol/campeonato-baiano/'
  }
};
  async function consultarCompeticao(chave, faseCopa = 8) {
    let fonte = '';
    let nome = '';
    let classificacao = [];
    let jogos = [];
    let grupos = {};
    let dadosOriginais = {};
   let rodadaFinal = Number(rodada) || null;
   

  if (chave === 'copinha') {
 const dadosCopinha = {"competicao":"Copinha Sil 2027","temporada":"2027","fonte":"Federação Paulista de Futebol","fase":"Primeira fase","grupos":[{"nome":"GRUPO 1","sede":"VOTUPORANGA","jogos":[{"id":1,"grupo":"GRUPO 1","data":"03/01/2027","hora":"16:00","mandante":{"nome":"CA VOTUPORANGUENSE"},"visitante":{"nome":"PAULISTANO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"16:00"},{"id":2,"grupo":"GRUPO 1","data":"03/01/2027","hora":"18:15","mandante":{"nome":"FORTALEZA EC"},"visitante":{"nome":"MIRASSOL FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"18:15"},{"id":65,"grupo":"GRUPO 1","data":"06/01/2027","hora":"18:45","mandante":{"nome":"CA VOTUPORANGUENSE"},"visitante":{"nome":"MIRASSOL FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":66,"grupo":"GRUPO 1","data":"06/01/2027","hora":"21:00","mandante":{"nome":"PAULISTANO FC"},"visitante":{"nome":"FORTALEZA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"21:00"},{"id":129,"grupo":"GRUPO 1","data":"09/01/2027","hora":"16:00","mandante":{"nome":"MIRASSOL FC"},"visitante":{"nome":"PAULISTANO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"16:00"},{"id":130,"grupo":"GRUPO 1","data":"09/01/2027","hora":"18:15","mandante":{"nome":"CA VOTUPORANGUENSE"},"visitante":{"nome":"FORTALEZA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"18:15"}],"classificacao":[{"nome_popular":"CA VOTUPORANGUENSE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"PAULISTANO FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"FORTALEZA EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"MIRASSOL FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 2","sede":"JOSÉ BONIFÁCIO","jogos":[{"id":3,"grupo":"GRUPO 2","data":"03/01/2027","hora":"12:45","mandante":{"nome":"JOSÉ BONIFÁCIO FC"},"visitante":{"nome":"OLÍMPICO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":4,"grupo":"GRUPO 2","data":"03/01/2027","hora":"15:00","mandante":{"nome":"AMÉRICA FC"},"visitante":{"nome":"GUARANI FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":67,"grupo":"GRUPO 2","data":"06/01/2027","hora":"08:45","mandante":{"nome":"JOSÉ BONIFÁCIO FC"},"visitante":{"nome":"GUARANI FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"08:45"},{"id":68,"grupo":"GRUPO 2","data":"06/01/2027","hora":"11:00","mandante":{"nome":"OLÍMPICO EC"},"visitante":{"nome":"AMÉRICA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"11:00"},{"id":131,"grupo":"GRUPO 2","data":"09/01/2027","hora":"12:45","mandante":{"nome":"GUARANI FC"},"visitante":{"nome":"OLÍMPICO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":132,"grupo":"GRUPO 2","data":"09/01/2027","hora":"15:00","mandante":{"nome":"JOSÉ BONIFÁCIO FC"},"visitante":{"nome":"AMÉRICA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"}],"classificacao":[{"nome_popular":"JOSÉ BONIFÁCIO FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"OLÍMPICO EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"AMÉRICA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"GUARANI FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 3","sede":"SÃO JOSÉ DO RIO PRETO","jogos":[{"id":5,"grupo":"GRUPO 3","data":"02/01/2027","hora":"12:45","mandante":{"nome":"AMÉRICA FC"},"visitante":{"nome":"ATHLETIC CLUB SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"02/01/2027","hora_realizacao":"12:45"},{"id":6,"grupo":"GRUPO 3","data":"02/01/2027","hora":"15:00","mandante":{"nome":"GRÊMIO FBPA"},"visitante":{"nome":"ARAUCÁRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"02/01/2027","hora_realizacao":"15:00"},{"id":69,"grupo":"GRUPO 3","data":"05/01/2027","hora":"08:45","mandante":{"nome":"AMÉRICA FC"},"visitante":{"nome":"ARAUCÁRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"08:45"},{"id":70,"grupo":"GRUPO 3","data":"05/01/2027","hora":"11:00","mandante":{"nome":"ATHLETIC CLUB SAF"},"visitante":{"nome":"GRÊMIO FBPA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"11:00"},{"id":133,"grupo":"GRUPO 3","data":"08/01/2027","hora":"08:45","mandante":{"nome":"ARAUCÁRIA SAF"},"visitante":{"nome":"ATHLETIC CLUB SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"08:45"},{"id":134,"grupo":"GRUPO 3","data":"08/01/2027","hora":"11:00","mandante":{"nome":"AMÉRICA FC"},"visitante":{"nome":"GRÊMIO FBPA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"11:00"}],"classificacao":[{"nome_popular":"AMÉRICA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"ATHLETIC CLUB SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"GRÊMIO FBPA","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"ARAUCÁRIA SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 4","sede":"OLÍMPIA","jogos":[{"id":7,"grupo":"GRUPO 4","data":"03/01/2027","hora":"17:45","mandante":{"nome":"OLÍMPIA FC"},"visitante":{"nome":"JUVENTUDE SAMAS"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"17:45"},{"id":8,"grupo":"GRUPO 4","data":"03/01/2027","hora":"20:00","mandante":{"nome":"GOIÁS EC"},"visitante":{"nome":"RED BULL BRAGANTINO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"20:00"},{"id":71,"grupo":"GRUPO 4","data":"06/01/2027","hora":"16:45","mandante":{"nome":"JUVENTUDE SAMAS"},"visitante":{"nome":"GOIÁS EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"16:45"},{"id":72,"grupo":"GRUPO 4","data":"06/01/2027","hora":"19:00","mandante":{"nome":"OLÍMPIA FC"},"visitante":{"nome":"RED BULL BRAGANTINO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"19:00"},{"id":135,"grupo":"GRUPO 4","data":"09/01/2027","hora":"18:45","mandante":{"nome":"RED BULL BRAGANTINO"},"visitante":{"nome":"JUVENTUDE SAMAS"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"18:45"},{"id":136,"grupo":"GRUPO 4","data":"09/01/2027","hora":"21:00","mandante":{"nome":"OLÍMPIA FC"},"visitante":{"nome":"GOIÁS EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"21:00"}],"classificacao":[{"nome_popular":"OLÍMPIA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"JUVENTUDE SAMAS","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"GOIÁS EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"RED BULL BRAGANTINO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 5","sede":"ASSIS","jogos":[{"id":9,"grupo":"GRUPO 5","data":"03/01/2027","hora":"16:00","mandante":{"nome":"EC VITÓRIA SAF"},"visitante":{"nome":"CSA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"16:00"},{"id":10,"grupo":"GRUPO 5","data":"03/01/2027","hora":"18:15","mandante":{"nome":"VOCEM"},"visitante":{"nome":"FLUMINENSE EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"18:15"},{"id":73,"grupo":"GRUPO 5","data":"06/01/2027","hora":"16:00","mandante":{"nome":"VOCEM"},"visitante":{"nome":"CSA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"16:00"},{"id":74,"grupo":"GRUPO 5","data":"06/01/2027","hora":"18:45","mandante":{"nome":"FLUMINENSE EC"},"visitante":{"nome":"EC VITÓRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":137,"grupo":"GRUPO 5","data":"09/01/2027","hora":"16:00","mandante":{"nome":"CSA"},"visitante":{"nome":"FLUMINENSE EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"16:00"},{"id":138,"grupo":"GRUPO 5","data":"09/01/2027","hora":"18:15","mandante":{"nome":"VOCEM"},"visitante":{"nome":"EC VITÓRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"18:15"}],"classificacao":[{"nome_popular":"EC VITÓRIA SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"CSA","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"VOCEM","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"FLUMINENSE EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 6","sede":"PRESIDENTE PRUDENTE","jogos":[{"id":11,"grupo":"GRUPO 6","data":"03/01/2027","hora":"15:00","mandante":{"nome":"A CHAPECOENSE F"},"visitante":{"nome":"BANGU AC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":12,"grupo":"GRUPO 6","data":"03/01/2027","hora":"17:15","mandante":{"nome":"GRÊMIO PRUDENTE"},"visitante":{"nome":"RIO BRANCO AC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"17:15"},{"id":75,"grupo":"GRUPO 6","data":"06/01/2027","hora":"18:45","mandante":{"nome":"GRÊMIO PRUDENTE"},"visitante":{"nome":"BANGU AC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":76,"grupo":"GRUPO 6","data":"06/01/2027","hora":"21:00","mandante":{"nome":"RIO BRANCO AC SAF"},"visitante":{"nome":"A CHAPECOENSE F"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"21:00"},{"id":139,"grupo":"GRUPO 6","data":"09/01/2027","hora":"15:00","mandante":{"nome":"BANGU AC"},"visitante":{"nome":"RIO BRANCO AC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"},{"id":140,"grupo":"GRUPO 6","data":"09/01/2027","hora":"17:15","mandante":{"nome":"GRÊMIO PRUDENTE"},"visitante":{"nome":"A CHAPECOENSE F"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"17:15"}],"classificacao":[{"nome_popular":"A CHAPECOENSE F","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"BANGU AC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"GRÊMIO PRUDENTE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"RIO BRANCO AC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 7","sede":"EMBU DAS ARTES","jogos":[{"id":13,"grupo":"GRUPO 7","data":"03/01/2027","hora":"15:00","mandante":{"nome":"REFERÊNCIA FC SAF"},"visitante":{"nome":"MONTE RORAIMA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":14,"grupo":"GRUPO 7","data":"03/01/2027","hora":"17:15","mandante":{"nome":"AMÉRICA FC SAF"},"visitante":{"nome":"SERTÃOZINHO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"17:15"},{"id":77,"grupo":"GRUPO 7","data":"06/01/2027","hora":"16:45","mandante":{"nome":"REFERÊNCIA FC SAF"},"visitante":{"nome":"SERTÃOZINHO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"16:45"},{"id":78,"grupo":"GRUPO 7","data":"06/01/2027","hora":"19:00","mandante":{"nome":"MONTE RORAIMA FC"},"visitante":{"nome":"AMÉRICA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"19:00"},{"id":141,"grupo":"GRUPO 7","data":"09/01/2027","hora":"15:00","mandante":{"nome":"SERTÃOZINHO FC"},"visitante":{"nome":"MONTE RORAIMA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"},{"id":142,"grupo":"GRUPO 7","data":"09/01/2027","hora":"17:15","mandante":{"nome":"REFERÊNCIA FC SAF"},"visitante":{"nome":"AMÉRICA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"17:15"}],"classificacao":[{"nome_popular":"REFERÊNCIA FC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"MONTE RORAIMA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"AMÉRICA FC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"SERTÃOZINHO FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 8","sede":"SOROCABA","jogos":[{"id":15,"grupo":"GRUPO 8","data":"03/01/2027","hora":"08:45","mandante":{"nome":"REAL SOCCER"},"visitante":{"nome":"SAF CFA TIROL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"08:45"},{"id":16,"grupo":"GRUPO 8","data":"03/01/2027","hora":"11:00","mandante":{"nome":"SC CORINTHIANS PTA"},"visitante":{"nome":"CERRADO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"11:00"},{"id":79,"grupo":"GRUPO 8","data":"06/01/2027","hora":"18:45","mandante":{"nome":"REAL SOCCER"},"visitante":{"nome":"CERRADO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":80,"grupo":"GRUPO 8","data":"06/01/2027","hora":"21:00","mandante":{"nome":"SAF CFA TIROL"},"visitante":{"nome":"SC CORINTHIANS PTA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"21:00"},{"id":143,"grupo":"GRUPO 8","data":"09/01/2027","hora":"10:00","mandante":{"nome":"REAL SOCCER"},"visitante":{"nome":"SC CORINTHIANS PTA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"10:00"},{"id":144,"grupo":"GRUPO 8","data":"09/01/2027","hora":"12:45","mandante":{"nome":"CERRADO EC"},"visitante":{"nome":"SAF CFA TIROL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"}],"classificacao":[{"nome_popular":"REAL SOCCER","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"SAF CFA TIROL","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"SC CORINTHIANS PTA","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"CERRADO EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 9","sede":"FRANCA","jogos":[{"id":17,"grupo":"GRUPO 9","data":"02/01/2027","hora":"19:00","mandante":{"nome":"CLUBE ATLÉTICO MINEIRO"},"visitante":{"nome":"AA PONTE PRETA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"02/01/2027","hora_realizacao":"19:00"},{"id":18,"grupo":"GRUPO 9","data":"02/01/2027","hora":"21:15","mandante":{"nome":"AA FRANCANA"},"visitante":{"nome":"UNIÃO ATLÉTICO CLUBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"02/01/2027","hora_realizacao":"21:15"},{"id":81,"grupo":"GRUPO 9","data":"05/01/2027","hora":"18:45","mandante":{"nome":"UNIÃO ATLÉTICO CLUBE"},"visitante":{"nome":"CLUBE ATLÉTICO MINEIRO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"18:45"},{"id":82,"grupo":"GRUPO 9","data":"05/01/2027","hora":"21:00","mandante":{"nome":"AA FRANCANA"},"visitante":{"nome":"AA PONTE PRETA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"21:00"},{"id":145,"grupo":"GRUPO 9","data":"08/01/2027","hora":"18:00","mandante":{"nome":"AA PONTE PRETA"},"visitante":{"nome":"UNIÃO ATLÉTICO CLUBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"18:00"},{"id":146,"grupo":"GRUPO 9","data":"08/01/2027","hora":"20:15","mandante":{"nome":"AA FRANCANA"},"visitante":{"nome":"CLUBE ATLÉTICO MINEIRO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"20:15"}],"classificacao":[{"nome_popular":"CLUBE ATLÉTICO MINEIRO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"AA PONTE PRETA","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"AA FRANCANA","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"UNIÃO ATLÉTICO CLUBE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 10","sede":"PATROCÍNIO PAULISTA","jogos":[{"id":19,"grupo":"GRUPO 10","data":"03/01/2027","hora":"12:45","mandante":{"nome":"MEIA NOITE SAF"},"visitante":{"nome":"CSE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":20,"grupo":"GRUPO 10","data":"03/01/2027","hora":"15:00","mandante":{"nome":"CUIABÁ EC"},"visitante":{"nome":"COIMBRA EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":83,"grupo":"GRUPO 10","data":"06/01/2027","hora":"12:45","mandante":{"nome":"MEIA NOITE SAF"},"visitante":{"nome":"COIMBRA EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"12:45"},{"id":84,"grupo":"GRUPO 10","data":"06/01/2027","hora":"15:00","mandante":{"nome":"CSE"},"visitante":{"nome":"CUIABÁ EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:00"},{"id":147,"grupo":"GRUPO 10","data":"09/01/2027","hora":"12:45","mandante":{"nome":"COIMBRA EC SAF"},"visitante":{"nome":"CSE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":148,"grupo":"GRUPO 10","data":"09/01/2027","hora":"15:00","mandante":{"nome":"MEIA NOITE SAF"},"visitante":{"nome":"CUIABÁ EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"}],"classificacao":[{"nome_popular":"MEIA NOITE SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"CSE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"CUIABÁ EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"COIMBRA EC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 11","sede":"JAÚ","jogos":[{"id":21,"grupo":"GRUPO 11","data":"04/01/2027","hora":"18:45","mandante":{"nome":"EC XV DE JAÚ"},"visitante":{"nome":"JI-PARANÁ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"18:45"},{"id":22,"grupo":"GRUPO 11","data":"04/01/2027","hora":"21:00","mandante":{"nome":"EC BAHIA SAF"},"visitante":{"nome":"GRÊMIO NOVORIZONTINO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"21:00"},{"id":85,"grupo":"GRUPO 11","data":"07/01/2027","hora":"16:45","mandante":{"nome":"JI-PARANÁ FC"},"visitante":{"nome":"EC BAHIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"16:45"},{"id":86,"grupo":"GRUPO 11","data":"07/01/2027","hora":"19:00","mandante":{"nome":"EC XV DE JAÚ"},"visitante":{"nome":"GRÊMIO NOVORIZONTINO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:00"},{"id":149,"grupo":"GRUPO 11","data":"10/01/2027","hora":"15:00","mandante":{"nome":"GRÊMIO NOVORIZONTINO"},"visitante":{"nome":"JI-PARANÁ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"},{"id":150,"grupo":"GRUPO 11","data":"10/01/2027","hora":"17:15","mandante":{"nome":"EC XV DE JAÚ"},"visitante":{"nome":"EC BAHIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"17:15"}],"classificacao":[{"nome_popular":"EC XV DE JAÚ","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"JI-PARANÁ FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"EC BAHIA SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"GRÊMIO NOVORIZONTINO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 12","sede":"TIETÊ","jogos":[{"id":23,"grupo":"GRUPO 12","data":"03/01/2027","hora":"12:45","mandante":{"nome":"COMERCIAL FC (TIETÊ)"},"visitante":{"nome":"EC MACAPÁ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":24,"grupo":"GRUPO 12","data":"03/01/2027","hora":"15:00","mandante":{"nome":"NÁUTICO CAPIBARIBE"},"visitante":{"nome":"ITUANO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":87,"grupo":"GRUPO 12","data":"06/01/2027","hora":"12:45","mandante":{"nome":"COMERCIAL FC (TIETÊ)"},"visitante":{"nome":"ITUANO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"12:45"},{"id":88,"grupo":"GRUPO 12","data":"06/01/2027","hora":"15:00","mandante":{"nome":"EC MACAPÁ"},"visitante":{"nome":"NÁUTICO CAPIBARIBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:00"},{"id":151,"grupo":"GRUPO 12","data":"09/01/2027","hora":"12:45","mandante":{"nome":"ITUANO FC"},"visitante":{"nome":"EC MACAPÁ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":152,"grupo":"GRUPO 12","data":"09/01/2027","hora":"15:00","mandante":{"nome":"COMERCIAL FC (TIETÊ)"},"visitante":{"nome":"NÁUTICO CAPIBARIBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"}],"classificacao":[{"nome_popular":"COMERCIAL FC (TIETÊ)","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"EC MACAPÁ","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"NÁUTICO CAPIBARIBE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"ITUANO FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 13","sede":"RIBEIRÃO PRETO","jogos":[{"id":25,"grupo":"GRUPO 13","data":"03/01/2027","hora":"18:45","mandante":{"nome":"COMERCIAL FC RP"},"visitante":{"nome":"QFC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"18:45"},{"id":26,"grupo":"GRUPO 13","data":"03/01/2027","hora":"21:00","mandante":{"nome":"SAF BOTAFOGO"},"visitante":{"nome":"CAPIVARIANO FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"21:00"},{"id":89,"grupo":"GRUPO 13","data":"06/01/2027","hora":"16:45","mandante":{"nome":"COMERCIAL FC RP"},"visitante":{"nome":"CAPIVARIANO FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"16:45"},{"id":90,"grupo":"GRUPO 13","data":"06/01/2027","hora":"19:00","mandante":{"nome":"QFC SAF"},"visitante":{"nome":"SAF BOTAFOGO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"19:00"},{"id":153,"grupo":"GRUPO 13","data":"09/01/2027","hora":"10:00","mandante":{"nome":"COMERCIAL FC RP"},"visitante":{"nome":"SAF BOTAFOGO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"10:00"},{"id":154,"grupo":"GRUPO 13","data":"09/01/2027","hora":"12:45","mandante":{"nome":"CAPIVARIANO FC SAF"},"visitante":{"nome":"QFC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"}],"classificacao":[{"nome_popular":"COMERCIAL FC RP","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"QFC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"SAF BOTAFOGO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"CAPIVARIANO FC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 14","sede":"CRAVINHOS","jogos":[{"id":27,"grupo":"GRUPO 14","data":"03/01/2027","hora":"16:45","mandante":{"nome":"CORITIBA FC SAF"},"visitante":{"nome":"BOTAFOGO F S/A"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"16:45"},{"id":28,"grupo":"GRUPO 14","data":"03/01/2027","hora":"19:00","mandante":{"nome":"I9 FC"},"visitante":{"nome":"CE UNIÃO / ABC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"19:00"},{"id":91,"grupo":"GRUPO 14","data":"06/01/2027","hora":"18:45","mandante":{"nome":"I9 FC"},"visitante":{"nome":"BOTAFOGO F S/A"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":92,"grupo":"GRUPO 14","data":"06/01/2027","hora":"21:00","mandante":{"nome":"CE UNIÃO / ABC"},"visitante":{"nome":"CORITIBA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"21:00"},{"id":155,"grupo":"GRUPO 14","data":"09/01/2027","hora":"16:45","mandante":{"nome":"BOTAFOGO F S/A"},"visitante":{"nome":"CE UNIÃO / ABC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"16:45"},{"id":156,"grupo":"GRUPO 14","data":"09/01/2027","hora":"19:00","mandante":{"nome":"I9 FC"},"visitante":{"nome":"CORITIBA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"19:00"}],"classificacao":[{"nome_popular":"CORITIBA FC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"BOTAFOGO F S/A","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"I9 FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"CE UNIÃO / ABC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 15","sede":"SÃO CARLOS","jogos":[{"id":29,"grupo":"GRUPO 15","data":"04/01/2027","hora":"16:45","mandante":{"nome":"GRÊMIO SÃO-CARLENSE"},"visitante":{"nome":"CAPITÃO POÇO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"16:45"},{"id":30,"grupo":"GRUPO 15","data":"04/01/2027","hora":"19:00","mandante":{"nome":"SÃO PAULO FC"},"visitante":{"nome":"QUIXADÁ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:00"},{"id":93,"grupo":"GRUPO 15","data":"07/01/2027","hora":"17:00","mandante":{"nome":"CAPITÃO POÇO EC"},"visitante":{"nome":"SÃO PAULO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"17:00"},{"id":94,"grupo":"GRUPO 15","data":"07/01/2027","hora":"19:15","mandante":{"nome":"GRÊMIO SÃO-CARLENSE"},"visitante":{"nome":"QUIXADÁ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:15"},{"id":157,"grupo":"GRUPO 15","data":"10/01/2027","hora":"08:45","mandante":{"nome":"QUIXADÁ FC"},"visitante":{"nome":"CAPITÃO POÇO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":158,"grupo":"GRUPO 15","data":"10/01/2027","hora":"11:00","mandante":{"nome":"GRÊMIO SÃO-CARLENSE"},"visitante":{"nome":"SÃO PAULO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"}],"classificacao":[{"nome_popular":"GRÊMIO SÃO-CARLENSE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"CAPITÃO POÇO EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"SÃO PAULO FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"QUIXADÁ FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 16","sede":"PAULÍNIA","jogos":[{"id":31,"grupo":"GRUPO 16","data":"03/01/2027","hora":"12:45","mandante":{"nome":"SC PAULINENSE"},"visitante":{"nome":"EC SÃO JOSÉ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":32,"grupo":"GRUPO 16","data":"03/01/2027","hora":"15:00","mandante":{"nome":"AVAÍ FC"},"visitante":{"nome":"EC NOROESTE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":95,"grupo":"GRUPO 16","data":"06/01/2027","hora":"12:45","mandante":{"nome":"SC PAULINENSE"},"visitante":{"nome":"EC NOROESTE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"12:45"},{"id":96,"grupo":"GRUPO 16","data":"06/01/2027","hora":"15:00","mandante":{"nome":"EC SÃO JOSÉ"},"visitante":{"nome":"AVAÍ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:00"},{"id":159,"grupo":"GRUPO 16","data":"09/01/2027","hora":"12:45","mandante":{"nome":"EC NOROESTE"},"visitante":{"nome":"EC SÃO JOSÉ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":160,"grupo":"GRUPO 16","data":"09/01/2027","hora":"15:00","mandante":{"nome":"SC PAULINENSE"},"visitante":{"nome":"AVAÍ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"}],"classificacao":[{"nome_popular":"SC PAULINENSE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"EC SÃO JOSÉ","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"AVAÍ FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"EC NOROESTE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 17","sede":"COSMÓPOLIS","jogos":[{"id":33,"grupo":"GRUPO 17","data":"04/01/2027","hora":"12:45","mandante":{"nome":"COSMOPOLITANO SPORTS"},"visitante":{"nome":"MADUREIRA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":34,"grupo":"GRUPO 17","data":"04/01/2027","hora":"15:00","mandante":{"nome":"CLUBE DO REMO"},"visitante":{"nome":"EC ÁGUA SANTA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":97,"grupo":"GRUPO 17","data":"07/01/2027","hora":"12:45","mandante":{"nome":"COSMOPOLITANO SPORTS"},"visitante":{"nome":"EC ÁGUA SANTA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":98,"grupo":"GRUPO 17","data":"07/01/2027","hora":"15:00","mandante":{"nome":"MADUREIRA EC"},"visitante":{"nome":"CLUBE DO REMO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":161,"grupo":"GRUPO 17","data":"10/01/2027","hora":"08:45","mandante":{"nome":"EC ÁGUA SANTA"},"visitante":{"nome":"MADUREIRA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":162,"grupo":"GRUPO 17","data":"10/01/2027","hora":"11:00","mandante":{"nome":"COSMOPOLITANO SPORTS"},"visitante":{"nome":"CLUBE DO REMO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"}],"classificacao":[{"nome_popular":"COSMOPOLITANO SPORTS","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"MADUREIRA EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"CLUBE DO REMO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"EC ÁGUA SANTA","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 18","sede":"ARARAS","jogos":[{"id":35,"grupo":"GRUPO 18","data":"03/01/2027","hora":"19:00","mandante":{"nome":"SANTOS FC"},"visitante":{"nome":"OLÍMPICA DE ITABAIANA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"19:00"},{"id":36,"grupo":"GRUPO 18","data":"03/01/2027","hora":"21:15","mandante":{"nome":"UNIÃO SÃO JOÃO"},"visitante":{"nome":"PORTO VITÓRIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"21:15"},{"id":99,"grupo":"GRUPO 18","data":"06/01/2027","hora":"15:15","mandante":{"nome":"UNIÃO SÃO JOÃO"},"visitante":{"nome":"OLÍMPICA DE ITABAIANA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:15"},{"id":100,"grupo":"GRUPO 18","data":"06/01/2027","hora":"17:30","mandante":{"nome":"PORTO VITÓRIA FC"},"visitante":{"nome":"SANTOS FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"17:30"},{"id":163,"grupo":"GRUPO 18","data":"09/01/2027","hora":"16:45","mandante":{"nome":"OLÍMPICA DE ITABAIANA"},"visitante":{"nome":"PORTO VITÓRIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"16:45"},{"id":164,"grupo":"GRUPO 18","data":"09/01/2027","hora":"19:00","mandante":{"nome":"UNIÃO SÃO JOÃO"},"visitante":{"nome":"SANTOS FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"19:00"}],"classificacao":[{"nome_popular":"SANTOS FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"OLÍMPICA DE ITABAIANA","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"UNIÃO SÃO JOÃO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"PORTO VITÓRIA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 19","sede":"GUARULHOS","jogos":[{"id":37,"grupo":"GRUPO 19","data":"04/01/2027","hora":"12:45","mandante":{"nome":"AA FLAMENGO"},"visitante":{"nome":"EC CAMPO GRANDE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":38,"grupo":"GRUPO 19","data":"04/01/2027","hora":"15:00","mandante":{"nome":"CEARÁ SC"},"visitante":{"nome":"EC XV DE PIRACICABA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":101,"grupo":"GRUPO 19","data":"07/01/2027","hora":"12:45","mandante":{"nome":"EC CAMPO GRANDE"},"visitante":{"nome":"CEARÁ SC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":102,"grupo":"GRUPO 19","data":"07/01/2027","hora":"15:00","mandante":{"nome":"AA FLAMENGO"},"visitante":{"nome":"EC XV DE PIRACICABA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":165,"grupo":"GRUPO 19","data":"10/01/2027","hora":"12:45","mandante":{"nome":"EC XV DE PIRACICABA"},"visitante":{"nome":"EC CAMPO GRANDE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"12:45"},{"id":166,"grupo":"GRUPO 19","data":"10/01/2027","hora":"15:00","mandante":{"nome":"AA FLAMENGO"},"visitante":{"nome":"CEARÁ SC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"}],"classificacao":[{"nome_popular":"AA FLAMENGO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"EC CAMPO GRANDE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"CEARÁ SC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"EC XV DE PIRACICABA","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 20","sede":"TERCEIRO MILÊNIO  -  CAPITAL","jogos":[{"id":39,"grupo":"GRUPO 20","data":"04/01/2027","hora":"16:45","mandante":{"nome":"TERCEIRO MILÊNIO"},"visitante":{"nome":"TAILÂNDIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"16:45"},{"id":40,"grupo":"GRUPO 20","data":"04/01/2027","hora":"19:00","mandante":{"nome":"RETRÔ FC"},"visitante":{"nome":"PORTUGUESA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:00"},{"id":103,"grupo":"GRUPO 20","data":"07/01/2027","hora":"16:45","mandante":{"nome":"TERCEIRO MILÊNIO"},"visitante":{"nome":"PORTUGUESA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"16:45"},{"id":104,"grupo":"GRUPO 20","data":"07/01/2027","hora":"19:00","mandante":{"nome":"TAILÂNDIA FC"},"visitante":{"nome":"RETRÔ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:00"},{"id":167,"grupo":"GRUPO 20","data":"10/01/2027","hora":"08:45","mandante":{"nome":"PORTUGUESA SAF"},"visitante":{"nome":"TAILÂNDIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":168,"grupo":"GRUPO 20","data":"10/01/2027","hora":"11:00","mandante":{"nome":"TERCEIRO MILÊNIO"},"visitante":{"nome":"RETRÔ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"}],"classificacao":[{"nome_popular":"TERCEIRO MILÊNIO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"TAILÂNDIA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"RETRÔ FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"PORTUGUESA SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 21","sede":"MOGI DAS CRUZES","jogos":[{"id":41,"grupo":"GRUPO 21","data":"03/01/2027","hora":"08:45","mandante":{"nome":"UNIÃO MOGI DAS CRUZES FC"},"visitante":{"nome":"BARRA FC LTDA."},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"08:45"},{"id":42,"grupo":"GRUPO 21","data":"03/01/2027","hora":"11:00","mandante":{"nome":"VASCO DA GAMA SAF"},"visitante":{"nome":"SC CAMAÇARIENSE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"11:00"},{"id":105,"grupo":"GRUPO 21","data":"06/01/2027","hora":"12:45","mandante":{"nome":"UNIÃO MOGI DAS CRUZES FC"},"visitante":{"nome":"SC CAMAÇARIENSE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"12:45"},{"id":106,"grupo":"GRUPO 21","data":"06/01/2027","hora":"15:00","mandante":{"nome":"BARRA FC LTDA."},"visitante":{"nome":"VASCO DA GAMA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:00"},{"id":169,"grupo":"GRUPO 21","data":"09/01/2027","hora":"10:30","mandante":{"nome":"UNIÃO MOGI DAS CRUZES FC"},"visitante":{"nome":"VASCO DA GAMA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"10:30"},{"id":170,"grupo":"GRUPO 21","data":"09/01/2027","hora":"12:45","mandante":{"nome":"SC CAMAÇARIENSE"},"visitante":{"nome":"BARRA FC LTDA."},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"}],"classificacao":[{"nome_popular":"UNIÃO MOGI DAS CRUZES FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"BARRA FC LTDA.","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"VASCO DA GAMA SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"SC CAMAÇARIENSE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 22","sede":"ITAQUAQUECETUBA","jogos":[{"id":43,"grupo":"GRUPO 22","data":"04/01/2027","hora":"12:45","mandante":{"nome":"ITAQUAQUECETUBA AC"},"visitante":{"nome":"SOBRADINHO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":44,"grupo":"GRUPO 22","data":"04/01/2027","hora":"15:00","mandante":{"nome":"AMÉRICA FC SAF"},"visitante":{"nome":"FERROVIÁRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":107,"grupo":"GRUPO 22","data":"07/01/2027","hora":"12:45","mandante":{"nome":"SOBRADINHO EC"},"visitante":{"nome":"AMÉRICA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":108,"grupo":"GRUPO 22","data":"07/01/2027","hora":"15:00","mandante":{"nome":"ITAQUAQUECETUBA AC"},"visitante":{"nome":"FERROVIÁRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":171,"grupo":"GRUPO 22","data":"10/01/2027","hora":"08:45","mandante":{"nome":"FERROVIÁRIA SAF"},"visitante":{"nome":"SOBRADINHO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":172,"grupo":"GRUPO 22","data":"10/01/2027","hora":"11:00","mandante":{"nome":"ITAQUAQUECETUBA AC"},"visitante":{"nome":"AMÉRICA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"}],"classificacao":[{"nome_popular":"ITAQUAQUECETUBA AC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"SOBRADINHO EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"AMÉRICA FC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"FERROVIÁRIA SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 23","sede":"TAUBATÉ","jogos":[{"id":45,"grupo":"GRUPO 23","data":"04/01/2027","hora":"17:15","mandante":{"nome":"SC INTERNACIONAL"},"visitante":{"nome":"INDEPENDÊNCIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"17:15"},{"id":46,"grupo":"GRUPO 23","data":"04/01/2027","hora":"19:30","mandante":{"nome":"EC TAUBATÉ"},"visitante":{"nome":"GA SAMPAIO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:30"},{"id":109,"grupo":"GRUPO 23","data":"07/01/2027","hora":"18:45","mandante":{"nome":"EC TAUBATÉ"},"visitante":{"nome":"INDEPENDÊNCIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"18:45"},{"id":110,"grupo":"GRUPO 23","data":"07/01/2027","hora":"21:00","mandante":{"nome":"GA SAMPAIO"},"visitante":{"nome":"SC INTERNACIONAL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"21:00"},{"id":173,"grupo":"GRUPO 23","data":"10/01/2027","hora":"16:45","mandante":{"nome":"INDEPENDÊNCIA FC"},"visitante":{"nome":"GA SAMPAIO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"16:45"},{"id":174,"grupo":"GRUPO 23","data":"10/01/2027","hora":"19:00","mandante":{"nome":"EC TAUBATÉ"},"visitante":{"nome":"SC INTERNACIONAL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"19:00"}],"classificacao":[{"nome_popular":"SC INTERNACIONAL","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"INDEPENDÊNCIA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"EC TAUBATÉ","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"GA SAMPAIO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 24","sede":"GUARATINGUETÁ","jogos":[{"id":47,"grupo":"GRUPO 24","data":"04/01/2027","hora":"12:45","mandante":{"nome":"ATLÉTICO GUARATINGUETÁ SAF"},"visitante":{"nome":"RIO GRANDE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":48,"grupo":"GRUPO 24","data":"04/01/2027","hora":"15:00","mandante":{"nome":"VILA NOVA FC"},"visitante":{"nome":"SÃO JOSÉ EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":111,"grupo":"GRUPO 24","data":"07/01/2027","hora":"12:45","mandante":{"nome":"RIO GRANDE SAF"},"visitante":{"nome":"VILA NOVA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":112,"grupo":"GRUPO 24","data":"07/01/2027","hora":"15:00","mandante":{"nome":"ATLÉTICO GUARATINGUETÁ SAF"},"visitante":{"nome":"SÃO JOSÉ EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":175,"grupo":"GRUPO 24","data":"10/01/2027","hora":"08:45","mandante":{"nome":"SÃO JOSÉ EC SAF"},"visitante":{"nome":"RIO GRANDE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":176,"grupo":"GRUPO 24","data":"10/01/2027","hora":"11:00","mandante":{"nome":"ATLÉTICO GUARATINGUETÁ SAF"},"visitante":{"nome":"VILA NOVA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"}],"classificacao":[{"nome_popular":"ATLÉTICO GUARATINGUETÁ SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"RIO GRANDE SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"VILA NOVA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"SÃO JOSÉ EC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 25","sede":"BARUERI","jogos":[{"id":49,"grupo":"GRUPO 25","data":"05/01/2027","hora":"18:45","mandante":{"nome":"SANTA CRUZ FC"},"visitante":{"nome":"FC CASCAVEL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"18:45"},{"id":50,"grupo":"GRUPO 25","data":"05/01/2027","hora":"21:00","mandante":{"nome":"SE PALMEIRAS"},"visitante":{"nome":"PINHEIRO AC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"21:00"},{"id":113,"grupo":"GRUPO 25","data":"08/01/2027","hora":"18:45","mandante":{"nome":"PINHEIRO AC"},"visitante":{"nome":"SANTA CRUZ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"18:45"},{"id":114,"grupo":"GRUPO 25","data":"08/01/2027","hora":"21:00","mandante":{"nome":"SE PALMEIRAS"},"visitante":{"nome":"FC CASCAVEL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"21:00"},{"id":177,"grupo":"GRUPO 25","data":"11/01/2027","hora":"16:45","mandante":{"nome":"FC CASCAVEL"},"visitante":{"nome":"PINHEIRO AC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"11/01/2027","hora_realizacao":"16:45"},{"id":178,"grupo":"GRUPO 25","data":"11/01/2027","hora":"19:00","mandante":{"nome":"SE PALMEIRAS"},"visitante":{"nome":"SANTA CRUZ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"11/01/2027","hora_realizacao":"19:00"}],"classificacao":[{"nome_popular":"SANTA CRUZ FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"FC CASCAVEL","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"SE PALMEIRAS","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"PINHEIRO AC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 26","sede":"SANTANA DE PARNAÍBA","jogos":[{"id":51,"grupo":"GRUPO 26","data":"04/01/2027","hora":"16:45","mandante":{"nome":"EC JUVENTUDE"},"visitante":{"nome":"FLUMINENSE DE FEIRA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"16:45"},{"id":52,"grupo":"GRUPO 26","data":"04/01/2027","hora":"19:00","mandante":{"nome":"SFERA SAF"},"visitante":{"nome":"SÃO PAULO FC DO AMAPÁ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:00"},{"id":115,"grupo":"GRUPO 26","data":"07/01/2027","hora":"16:45","mandante":{"nome":"SÃO PAULO FC DO AMAPÁ"},"visitante":{"nome":"EC JUVENTUDE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"16:45"},{"id":116,"grupo":"GRUPO 26","data":"07/01/2027","hora":"19:00","mandante":{"nome":"SFERA SAF"},"visitante":{"nome":"FLUMINENSE DE FEIRA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:00"},{"id":179,"grupo":"GRUPO 26","data":"10/01/2027","hora":"15:00","mandante":{"nome":"FLUMINENSE DE FEIRA FC"},"visitante":{"nome":"SÃO PAULO FC DO AMAPÁ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"},{"id":180,"grupo":"GRUPO 26","data":"10/01/2027","hora":"17:15","mandante":{"nome":"SFERA SAF"},"visitante":{"nome":"EC JUVENTUDE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"17:15"}],"classificacao":[{"nome_popular":"EC JUVENTUDE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"FLUMINENSE DE FEIRA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"SFERA SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"SÃO PAULO FC DO AMAPÁ","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 27","sede":"OSASCO","jogos":[{"id":53,"grupo":"GRUPO 27","data":"04/01/2027","hora":"18:45","mandante":{"nome":"OSASCO SPORTING"},"visitante":{"nome":"BATALHÃO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"18:45"},{"id":54,"grupo":"GRUPO 27","data":"04/01/2027","hora":"21:00","mandante":{"nome":"FLUMINENSE FC"},"visitante":{"nome":"NACIONAL FAST CLUBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"21:00"},{"id":117,"grupo":"GRUPO 27","data":"07/01/2027","hora":"19:00","mandante":{"nome":"BATALHÃO FC"},"visitante":{"nome":"FLUMINENSE FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:00"},{"id":118,"grupo":"GRUPO 27","data":"07/01/2027","hora":"21:15","mandante":{"nome":"OSASCO SPORTING"},"visitante":{"nome":"NACIONAL FAST CLUBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"21:15"},{"id":181,"grupo":"GRUPO 27","data":"10/01/2027","hora":"08:45","mandante":{"nome":"NACIONAL FAST CLUBE"},"visitante":{"nome":"BATALHÃO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":182,"grupo":"GRUPO 27","data":"10/01/2027","hora":"11:00","mandante":{"nome":"OSASCO SPORTING"},"visitante":{"nome":"FLUMINENSE FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"}],"classificacao":[{"nome_popular":"OSASCO SPORTING","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"BATALHÃO FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"FLUMINENSE FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"NACIONAL FAST CLUBE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 28","sede":"CENTRO OLÍMPICO  -  CAPITAL","jogos":[{"id":55,"grupo":"GRUPO 28","data":"04/01/2027","hora":"16:45","mandante":{"nome":"AD CENTRO OLÍMPICO"},"visitante":{"nome":"SAMPAIO CORRÊA FE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"16:45"},{"id":56,"grupo":"GRUPO 28","data":"04/01/2027","hora":"19:00","mandante":{"nome":"CRB"},"visitante":{"nome":"AA PORTUGUESA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:00"},{"id":119,"grupo":"GRUPO 28","data":"07/01/2027","hora":"18:45","mandante":{"nome":"SAMPAIO CORRÊA FE"},"visitante":{"nome":"CRB"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"18:45"},{"id":120,"grupo":"GRUPO 28","data":"07/01/2027","hora":"21:00","mandante":{"nome":"AD CENTRO OLÍMPICO"},"visitante":{"nome":"AA PORTUGUESA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"21:00"},{"id":183,"grupo":"GRUPO 28","data":"10/01/2027","hora":"15:00","mandante":{"nome":"AA PORTUGUESA"},"visitante":{"nome":"SAMPAIO CORRÊA FE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"},{"id":184,"grupo":"GRUPO 28","data":"10/01/2027","hora":"17:15","mandante":{"nome":"AD CENTRO OLÍMPICO"},"visitante":{"nome":"CRB"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"17:15"}],"classificacao":[{"nome_popular":"AD CENTRO OLÍMPICO","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"SAMPAIO CORRÊA FE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"CRB","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"AA PORTUGUESA","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 29","sede":"NACIONAL  -  CAPITAL","jogos":[{"id":57,"grupo":"GRUPO 29","data":"04/01/2027","hora":"08:45","mandante":{"nome":"NACIONAL AC"},"visitante":{"nome":"PATRIOTAS FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"08:45"},{"id":58,"grupo":"GRUPO 29","data":"04/01/2027","hora":"11:00","mandante":{"nome":"SPORT RECIFE"},"visitante":{"nome":"SÃO BERNARDO FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"11:00"},{"id":121,"grupo":"GRUPO 29","data":"07/01/2027","hora":"12:45","mandante":{"nome":"NACIONAL AC"},"visitante":{"nome":"SÃO BERNARDO FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":122,"grupo":"GRUPO 29","data":"07/01/2027","hora":"15:00","mandante":{"nome":"PATRIOTAS FC"},"visitante":{"nome":"SPORT RECIFE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":185,"grupo":"GRUPO 29","data":"10/01/2027","hora":"12:45","mandante":{"nome":"SÃO BERNARDO FC SAF"},"visitante":{"nome":"PATRIOTAS FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"12:45"},{"id":186,"grupo":"GRUPO 29","data":"10/01/2027","hora":"15:00","mandante":{"nome":"NACIONAL AC"},"visitante":{"nome":"SPORT RECIFE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"}],"classificacao":[{"nome_popular":"NACIONAL AC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"PATRIOTAS FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"SPORT RECIFE","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"SÃO BERNARDO FC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 30","sede":"JUVENTUS  -  CAPITAL","jogos":[{"id":59,"grupo":"GRUPO 30","data":"03/01/2027","hora":"12:45","mandante":{"nome":"CA JUVENTUS"},"visitante":{"nome":"CANAÃ EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":60,"grupo":"GRUPO 30","data":"03/01/2027","hora":"15:00","mandante":{"nome":"CRICIÚMA EC"},"visitante":{"nome":"EC SÃO BERNARDO SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":123,"grupo":"GRUPO 30","data":"06/01/2027","hora":"08:45","mandante":{"nome":"CANAÃ EC"},"visitante":{"nome":"CRICIÚMA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"08:45"},{"id":124,"grupo":"GRUPO 30","data":"06/01/2027","hora":"11:00","mandante":{"nome":"CA JUVENTUS"},"visitante":{"nome":"EC SÃO BERNARDO SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"11:00"},{"id":187,"grupo":"GRUPO 30","data":"09/01/2027","hora":"12:45","mandante":{"nome":"EC SÃO BERNARDO SAF"},"visitante":{"nome":"CANAÃ EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":188,"grupo":"GRUPO 30","data":"09/01/2027","hora":"15:00","mandante":{"nome":"CA JUVENTUS"},"visitante":{"nome":"CRICIÚMA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"}],"classificacao":[{"nome_popular":"CA JUVENTUS","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"CANAÃ EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"CRICIÚMA EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"EC SÃO BERNARDO SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 31","sede":"SANTO ANDRÉ","jogos":[{"id":61,"grupo":"GRUPO 31","data":"05/01/2027","hora":"15:00","mandante":{"nome":"CRUZEIRO EC SAF"},"visitante":{"nome":"TREZE FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"15:00"},{"id":62,"grupo":"GRUPO 31","data":"05/01/2027","hora":"17:15","mandante":{"nome":"EC SANTO ANDRÉ"},"visitante":{"nome":"AMADENSE EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"17:15"},{"id":125,"grupo":"GRUPO 31","data":"08/01/2027","hora":"16:45","mandante":{"nome":"EC SANTO ANDRÉ"},"visitante":{"nome":"TREZE FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"16:45"},{"id":126,"grupo":"GRUPO 31","data":"08/01/2027","hora":"19:00","mandante":{"nome":"AMADENSE EC"},"visitante":{"nome":"CRUZEIRO EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"19:00"},{"id":189,"grupo":"GRUPO 31","data":"11/01/2027","hora":"18:45","mandante":{"nome":"TREZE FC"},"visitante":{"nome":"AMADENSE EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"11/01/2027","hora_realizacao":"18:45"},{"id":190,"grupo":"GRUPO 31","data":"11/01/2027","hora":"21:00","mandante":{"nome":"EC SANTO ANDRÉ"},"visitante":{"nome":"CRUZEIRO EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"11/01/2027","hora_realizacao":"21:00"}],"classificacao":[{"nome_popular":"CRUZEIRO EC SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"TREZE FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"EC SANTO ANDRÉ","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"AMADENSE EC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]},{"nome":"GRUPO 32","sede":"IBRACHINA  -  CAPITAL","jogos":[{"id":63,"grupo":"GRUPO 32","data":"04/01/2027","hora":"12:45","mandante":{"nome":"IBRACHINA FC"},"visitante":{"nome":"PAYSANDU SC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":64,"grupo":"GRUPO 32","data":"04/01/2027","hora":"15:00","mandante":{"nome":"ATLÉTICO GOIANIENSE SAF"},"visitante":{"nome":"BRASILIENSE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":127,"grupo":"GRUPO 32","data":"07/01/2027","hora":"12:45","mandante":{"nome":"PAYSANDU SC"},"visitante":{"nome":"ATLÉTICO GOIANIENSE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":128,"grupo":"GRUPO 32","data":"07/01/2027","hora":"15:00","mandante":{"nome":"IBRACHINA FC"},"visitante":{"nome":"BRASILIENSE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":191,"grupo":"GRUPO 32","data":"10/01/2027","hora":"08:45","mandante":{"nome":"BRASILIENSE SAF"},"visitante":{"nome":"PAYSANDU SC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":192,"grupo":"GRUPO 32","data":"10/01/2027","hora":"11:00","mandante":{"nome":"IBRACHINA FC"},"visitante":{"nome":"ATLÉTICO GOIANIENSE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"}],"classificacao":[{"nome_popular":"IBRACHINA FC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":1},{"nome_popular":"PAYSANDU SC","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":2},{"nome_popular":"ATLÉTICO GOIANIENSE SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":3},{"nome_popular":"BRASILIENSE SAF","pontos":0,"jogos":0,"vitorias":0,"empates":0,"derrotas":0,"saldo_gols":0,"posicao":4}]}],"jogos":[{"id":1,"grupo":"GRUPO 1","data":"03/01/2027","hora":"16:00","mandante":{"nome":"CA VOTUPORANGUENSE"},"visitante":{"nome":"PAULISTANO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"16:00"},{"id":2,"grupo":"GRUPO 1","data":"03/01/2027","hora":"18:15","mandante":{"nome":"FORTALEZA EC"},"visitante":{"nome":"MIRASSOL FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"18:15"},{"id":65,"grupo":"GRUPO 1","data":"06/01/2027","hora":"18:45","mandante":{"nome":"CA VOTUPORANGUENSE"},"visitante":{"nome":"MIRASSOL FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":66,"grupo":"GRUPO 1","data":"06/01/2027","hora":"21:00","mandante":{"nome":"PAULISTANO FC"},"visitante":{"nome":"FORTALEZA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"21:00"},{"id":129,"grupo":"GRUPO 1","data":"09/01/2027","hora":"16:00","mandante":{"nome":"MIRASSOL FC"},"visitante":{"nome":"PAULISTANO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"16:00"},{"id":130,"grupo":"GRUPO 1","data":"09/01/2027","hora":"18:15","mandante":{"nome":"CA VOTUPORANGUENSE"},"visitante":{"nome":"FORTALEZA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"18:15"},{"id":3,"grupo":"GRUPO 2","data":"03/01/2027","hora":"12:45","mandante":{"nome":"JOSÉ BONIFÁCIO FC"},"visitante":{"nome":"OLÍMPICO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":4,"grupo":"GRUPO 2","data":"03/01/2027","hora":"15:00","mandante":{"nome":"AMÉRICA FC"},"visitante":{"nome":"GUARANI FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":67,"grupo":"GRUPO 2","data":"06/01/2027","hora":"08:45","mandante":{"nome":"JOSÉ BONIFÁCIO FC"},"visitante":{"nome":"GUARANI FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"08:45"},{"id":68,"grupo":"GRUPO 2","data":"06/01/2027","hora":"11:00","mandante":{"nome":"OLÍMPICO EC"},"visitante":{"nome":"AMÉRICA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"11:00"},{"id":131,"grupo":"GRUPO 2","data":"09/01/2027","hora":"12:45","mandante":{"nome":"GUARANI FC"},"visitante":{"nome":"OLÍMPICO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":132,"grupo":"GRUPO 2","data":"09/01/2027","hora":"15:00","mandante":{"nome":"JOSÉ BONIFÁCIO FC"},"visitante":{"nome":"AMÉRICA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"},{"id":5,"grupo":"GRUPO 3","data":"02/01/2027","hora":"12:45","mandante":{"nome":"AMÉRICA FC"},"visitante":{"nome":"ATHLETIC CLUB SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"02/01/2027","hora_realizacao":"12:45"},{"id":6,"grupo":"GRUPO 3","data":"02/01/2027","hora":"15:00","mandante":{"nome":"GRÊMIO FBPA"},"visitante":{"nome":"ARAUCÁRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"02/01/2027","hora_realizacao":"15:00"},{"id":69,"grupo":"GRUPO 3","data":"05/01/2027","hora":"08:45","mandante":{"nome":"AMÉRICA FC"},"visitante":{"nome":"ARAUCÁRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"08:45"},{"id":70,"grupo":"GRUPO 3","data":"05/01/2027","hora":"11:00","mandante":{"nome":"ATHLETIC CLUB SAF"},"visitante":{"nome":"GRÊMIO FBPA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"11:00"},{"id":133,"grupo":"GRUPO 3","data":"08/01/2027","hora":"08:45","mandante":{"nome":"ARAUCÁRIA SAF"},"visitante":{"nome":"ATHLETIC CLUB SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"08:45"},{"id":134,"grupo":"GRUPO 3","data":"08/01/2027","hora":"11:00","mandante":{"nome":"AMÉRICA FC"},"visitante":{"nome":"GRÊMIO FBPA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"11:00"},{"id":7,"grupo":"GRUPO 4","data":"03/01/2027","hora":"17:45","mandante":{"nome":"OLÍMPIA FC"},"visitante":{"nome":"JUVENTUDE SAMAS"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"17:45"},{"id":8,"grupo":"GRUPO 4","data":"03/01/2027","hora":"20:00","mandante":{"nome":"GOIÁS EC"},"visitante":{"nome":"RED BULL BRAGANTINO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"20:00"},{"id":71,"grupo":"GRUPO 4","data":"06/01/2027","hora":"16:45","mandante":{"nome":"JUVENTUDE SAMAS"},"visitante":{"nome":"GOIÁS EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"16:45"},{"id":72,"grupo":"GRUPO 4","data":"06/01/2027","hora":"19:00","mandante":{"nome":"OLÍMPIA FC"},"visitante":{"nome":"RED BULL BRAGANTINO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"19:00"},{"id":135,"grupo":"GRUPO 4","data":"09/01/2027","hora":"18:45","mandante":{"nome":"RED BULL BRAGANTINO"},"visitante":{"nome":"JUVENTUDE SAMAS"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"18:45"},{"id":136,"grupo":"GRUPO 4","data":"09/01/2027","hora":"21:00","mandante":{"nome":"OLÍMPIA FC"},"visitante":{"nome":"GOIÁS EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"21:00"},{"id":9,"grupo":"GRUPO 5","data":"03/01/2027","hora":"16:00","mandante":{"nome":"EC VITÓRIA SAF"},"visitante":{"nome":"CSA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"16:00"},{"id":10,"grupo":"GRUPO 5","data":"03/01/2027","hora":"18:15","mandante":{"nome":"VOCEM"},"visitante":{"nome":"FLUMINENSE EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"18:15"},{"id":73,"grupo":"GRUPO 5","data":"06/01/2027","hora":"16:00","mandante":{"nome":"VOCEM"},"visitante":{"nome":"CSA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"16:00"},{"id":74,"grupo":"GRUPO 5","data":"06/01/2027","hora":"18:45","mandante":{"nome":"FLUMINENSE EC"},"visitante":{"nome":"EC VITÓRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":137,"grupo":"GRUPO 5","data":"09/01/2027","hora":"16:00","mandante":{"nome":"CSA"},"visitante":{"nome":"FLUMINENSE EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"16:00"},{"id":138,"grupo":"GRUPO 5","data":"09/01/2027","hora":"18:15","mandante":{"nome":"VOCEM"},"visitante":{"nome":"EC VITÓRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"18:15"},{"id":11,"grupo":"GRUPO 6","data":"03/01/2027","hora":"15:00","mandante":{"nome":"A CHAPECOENSE F"},"visitante":{"nome":"BANGU AC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":12,"grupo":"GRUPO 6","data":"03/01/2027","hora":"17:15","mandante":{"nome":"GRÊMIO PRUDENTE"},"visitante":{"nome":"RIO BRANCO AC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"17:15"},{"id":75,"grupo":"GRUPO 6","data":"06/01/2027","hora":"18:45","mandante":{"nome":"GRÊMIO PRUDENTE"},"visitante":{"nome":"BANGU AC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":76,"grupo":"GRUPO 6","data":"06/01/2027","hora":"21:00","mandante":{"nome":"RIO BRANCO AC SAF"},"visitante":{"nome":"A CHAPECOENSE F"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"21:00"},{"id":139,"grupo":"GRUPO 6","data":"09/01/2027","hora":"15:00","mandante":{"nome":"BANGU AC"},"visitante":{"nome":"RIO BRANCO AC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"},{"id":140,"grupo":"GRUPO 6","data":"09/01/2027","hora":"17:15","mandante":{"nome":"GRÊMIO PRUDENTE"},"visitante":{"nome":"A CHAPECOENSE F"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"17:15"},{"id":13,"grupo":"GRUPO 7","data":"03/01/2027","hora":"15:00","mandante":{"nome":"REFERÊNCIA FC SAF"},"visitante":{"nome":"MONTE RORAIMA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":14,"grupo":"GRUPO 7","data":"03/01/2027","hora":"17:15","mandante":{"nome":"AMÉRICA FC SAF"},"visitante":{"nome":"SERTÃOZINHO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"17:15"},{"id":77,"grupo":"GRUPO 7","data":"06/01/2027","hora":"16:45","mandante":{"nome":"REFERÊNCIA FC SAF"},"visitante":{"nome":"SERTÃOZINHO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"16:45"},{"id":78,"grupo":"GRUPO 7","data":"06/01/2027","hora":"19:00","mandante":{"nome":"MONTE RORAIMA FC"},"visitante":{"nome":"AMÉRICA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"19:00"},{"id":141,"grupo":"GRUPO 7","data":"09/01/2027","hora":"15:00","mandante":{"nome":"SERTÃOZINHO FC"},"visitante":{"nome":"MONTE RORAIMA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"},{"id":142,"grupo":"GRUPO 7","data":"09/01/2027","hora":"17:15","mandante":{"nome":"REFERÊNCIA FC SAF"},"visitante":{"nome":"AMÉRICA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"17:15"},{"id":15,"grupo":"GRUPO 8","data":"03/01/2027","hora":"08:45","mandante":{"nome":"REAL SOCCER"},"visitante":{"nome":"SAF CFA TIROL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"08:45"},{"id":16,"grupo":"GRUPO 8","data":"03/01/2027","hora":"11:00","mandante":{"nome":"SC CORINTHIANS PTA"},"visitante":{"nome":"CERRADO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"11:00"},{"id":79,"grupo":"GRUPO 8","data":"06/01/2027","hora":"18:45","mandante":{"nome":"REAL SOCCER"},"visitante":{"nome":"CERRADO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":80,"grupo":"GRUPO 8","data":"06/01/2027","hora":"21:00","mandante":{"nome":"SAF CFA TIROL"},"visitante":{"nome":"SC CORINTHIANS PTA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"21:00"},{"id":143,"grupo":"GRUPO 8","data":"09/01/2027","hora":"10:00","mandante":{"nome":"REAL SOCCER"},"visitante":{"nome":"SC CORINTHIANS PTA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"10:00"},{"id":144,"grupo":"GRUPO 8","data":"09/01/2027","hora":"12:45","mandante":{"nome":"CERRADO EC"},"visitante":{"nome":"SAF CFA TIROL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":17,"grupo":"GRUPO 9","data":"02/01/2027","hora":"19:00","mandante":{"nome":"CLUBE ATLÉTICO MINEIRO"},"visitante":{"nome":"AA PONTE PRETA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"02/01/2027","hora_realizacao":"19:00"},{"id":18,"grupo":"GRUPO 9","data":"02/01/2027","hora":"21:15","mandante":{"nome":"AA FRANCANA"},"visitante":{"nome":"UNIÃO ATLÉTICO CLUBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"02/01/2027","hora_realizacao":"21:15"},{"id":81,"grupo":"GRUPO 9","data":"05/01/2027","hora":"18:45","mandante":{"nome":"UNIÃO ATLÉTICO CLUBE"},"visitante":{"nome":"CLUBE ATLÉTICO MINEIRO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"18:45"},{"id":82,"grupo":"GRUPO 9","data":"05/01/2027","hora":"21:00","mandante":{"nome":"AA FRANCANA"},"visitante":{"nome":"AA PONTE PRETA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"21:00"},{"id":145,"grupo":"GRUPO 9","data":"08/01/2027","hora":"18:00","mandante":{"nome":"AA PONTE PRETA"},"visitante":{"nome":"UNIÃO ATLÉTICO CLUBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"18:00"},{"id":146,"grupo":"GRUPO 9","data":"08/01/2027","hora":"20:15","mandante":{"nome":"AA FRANCANA"},"visitante":{"nome":"CLUBE ATLÉTICO MINEIRO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"20:15"},{"id":19,"grupo":"GRUPO 10","data":"03/01/2027","hora":"12:45","mandante":{"nome":"MEIA NOITE SAF"},"visitante":{"nome":"CSE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":20,"grupo":"GRUPO 10","data":"03/01/2027","hora":"15:00","mandante":{"nome":"CUIABÁ EC"},"visitante":{"nome":"COIMBRA EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":83,"grupo":"GRUPO 10","data":"06/01/2027","hora":"12:45","mandante":{"nome":"MEIA NOITE SAF"},"visitante":{"nome":"COIMBRA EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"12:45"},{"id":84,"grupo":"GRUPO 10","data":"06/01/2027","hora":"15:00","mandante":{"nome":"CSE"},"visitante":{"nome":"CUIABÁ EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:00"},{"id":147,"grupo":"GRUPO 10","data":"09/01/2027","hora":"12:45","mandante":{"nome":"COIMBRA EC SAF"},"visitante":{"nome":"CSE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":148,"grupo":"GRUPO 10","data":"09/01/2027","hora":"15:00","mandante":{"nome":"MEIA NOITE SAF"},"visitante":{"nome":"CUIABÁ EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"},{"id":21,"grupo":"GRUPO 11","data":"04/01/2027","hora":"18:45","mandante":{"nome":"EC XV DE JAÚ"},"visitante":{"nome":"JI-PARANÁ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"18:45"},{"id":22,"grupo":"GRUPO 11","data":"04/01/2027","hora":"21:00","mandante":{"nome":"EC BAHIA SAF"},"visitante":{"nome":"GRÊMIO NOVORIZONTINO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"21:00"},{"id":85,"grupo":"GRUPO 11","data":"07/01/2027","hora":"16:45","mandante":{"nome":"JI-PARANÁ FC"},"visitante":{"nome":"EC BAHIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"16:45"},{"id":86,"grupo":"GRUPO 11","data":"07/01/2027","hora":"19:00","mandante":{"nome":"EC XV DE JAÚ"},"visitante":{"nome":"GRÊMIO NOVORIZONTINO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:00"},{"id":149,"grupo":"GRUPO 11","data":"10/01/2027","hora":"15:00","mandante":{"nome":"GRÊMIO NOVORIZONTINO"},"visitante":{"nome":"JI-PARANÁ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"},{"id":150,"grupo":"GRUPO 11","data":"10/01/2027","hora":"17:15","mandante":{"nome":"EC XV DE JAÚ"},"visitante":{"nome":"EC BAHIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"17:15"},{"id":23,"grupo":"GRUPO 12","data":"03/01/2027","hora":"12:45","mandante":{"nome":"COMERCIAL FC (TIETÊ)"},"visitante":{"nome":"EC MACAPÁ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":24,"grupo":"GRUPO 12","data":"03/01/2027","hora":"15:00","mandante":{"nome":"NÁUTICO CAPIBARIBE"},"visitante":{"nome":"ITUANO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":87,"grupo":"GRUPO 12","data":"06/01/2027","hora":"12:45","mandante":{"nome":"COMERCIAL FC (TIETÊ)"},"visitante":{"nome":"ITUANO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"12:45"},{"id":88,"grupo":"GRUPO 12","data":"06/01/2027","hora":"15:00","mandante":{"nome":"EC MACAPÁ"},"visitante":{"nome":"NÁUTICO CAPIBARIBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:00"},{"id":151,"grupo":"GRUPO 12","data":"09/01/2027","hora":"12:45","mandante":{"nome":"ITUANO FC"},"visitante":{"nome":"EC MACAPÁ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":152,"grupo":"GRUPO 12","data":"09/01/2027","hora":"15:00","mandante":{"nome":"COMERCIAL FC (TIETÊ)"},"visitante":{"nome":"NÁUTICO CAPIBARIBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"},{"id":25,"grupo":"GRUPO 13","data":"03/01/2027","hora":"18:45","mandante":{"nome":"COMERCIAL FC RP"},"visitante":{"nome":"QFC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"18:45"},{"id":26,"grupo":"GRUPO 13","data":"03/01/2027","hora":"21:00","mandante":{"nome":"SAF BOTAFOGO"},"visitante":{"nome":"CAPIVARIANO FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"21:00"},{"id":89,"grupo":"GRUPO 13","data":"06/01/2027","hora":"16:45","mandante":{"nome":"COMERCIAL FC RP"},"visitante":{"nome":"CAPIVARIANO FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"16:45"},{"id":90,"grupo":"GRUPO 13","data":"06/01/2027","hora":"19:00","mandante":{"nome":"QFC SAF"},"visitante":{"nome":"SAF BOTAFOGO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"19:00"},{"id":153,"grupo":"GRUPO 13","data":"09/01/2027","hora":"10:00","mandante":{"nome":"COMERCIAL FC RP"},"visitante":{"nome":"SAF BOTAFOGO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"10:00"},{"id":154,"grupo":"GRUPO 13","data":"09/01/2027","hora":"12:45","mandante":{"nome":"CAPIVARIANO FC SAF"},"visitante":{"nome":"QFC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":27,"grupo":"GRUPO 14","data":"03/01/2027","hora":"16:45","mandante":{"nome":"CORITIBA FC SAF"},"visitante":{"nome":"BOTAFOGO F S/A"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"16:45"},{"id":28,"grupo":"GRUPO 14","data":"03/01/2027","hora":"19:00","mandante":{"nome":"I9 FC"},"visitante":{"nome":"CE UNIÃO / ABC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"19:00"},{"id":91,"grupo":"GRUPO 14","data":"06/01/2027","hora":"18:45","mandante":{"nome":"I9 FC"},"visitante":{"nome":"BOTAFOGO F S/A"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"18:45"},{"id":92,"grupo":"GRUPO 14","data":"06/01/2027","hora":"21:00","mandante":{"nome":"CE UNIÃO / ABC"},"visitante":{"nome":"CORITIBA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"21:00"},{"id":155,"grupo":"GRUPO 14","data":"09/01/2027","hora":"16:45","mandante":{"nome":"BOTAFOGO F S/A"},"visitante":{"nome":"CE UNIÃO / ABC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"16:45"},{"id":156,"grupo":"GRUPO 14","data":"09/01/2027","hora":"19:00","mandante":{"nome":"I9 FC"},"visitante":{"nome":"CORITIBA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"19:00"},{"id":29,"grupo":"GRUPO 15","data":"04/01/2027","hora":"16:45","mandante":{"nome":"GRÊMIO SÃO-CARLENSE"},"visitante":{"nome":"CAPITÃO POÇO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"16:45"},{"id":30,"grupo":"GRUPO 15","data":"04/01/2027","hora":"19:00","mandante":{"nome":"SÃO PAULO FC"},"visitante":{"nome":"QUIXADÁ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:00"},{"id":93,"grupo":"GRUPO 15","data":"07/01/2027","hora":"17:00","mandante":{"nome":"CAPITÃO POÇO EC"},"visitante":{"nome":"SÃO PAULO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"17:00"},{"id":94,"grupo":"GRUPO 15","data":"07/01/2027","hora":"19:15","mandante":{"nome":"GRÊMIO SÃO-CARLENSE"},"visitante":{"nome":"QUIXADÁ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:15"},{"id":157,"grupo":"GRUPO 15","data":"10/01/2027","hora":"08:45","mandante":{"nome":"QUIXADÁ FC"},"visitante":{"nome":"CAPITÃO POÇO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":158,"grupo":"GRUPO 15","data":"10/01/2027","hora":"11:00","mandante":{"nome":"GRÊMIO SÃO-CARLENSE"},"visitante":{"nome":"SÃO PAULO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"},{"id":31,"grupo":"GRUPO 16","data":"03/01/2027","hora":"12:45","mandante":{"nome":"SC PAULINENSE"},"visitante":{"nome":"EC SÃO JOSÉ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":32,"grupo":"GRUPO 16","data":"03/01/2027","hora":"15:00","mandante":{"nome":"AVAÍ FC"},"visitante":{"nome":"EC NOROESTE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":95,"grupo":"GRUPO 16","data":"06/01/2027","hora":"12:45","mandante":{"nome":"SC PAULINENSE"},"visitante":{"nome":"EC NOROESTE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"12:45"},{"id":96,"grupo":"GRUPO 16","data":"06/01/2027","hora":"15:00","mandante":{"nome":"EC SÃO JOSÉ"},"visitante":{"nome":"AVAÍ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:00"},{"id":159,"grupo":"GRUPO 16","data":"09/01/2027","hora":"12:45","mandante":{"nome":"EC NOROESTE"},"visitante":{"nome":"EC SÃO JOSÉ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":160,"grupo":"GRUPO 16","data":"09/01/2027","hora":"15:00","mandante":{"nome":"SC PAULINENSE"},"visitante":{"nome":"AVAÍ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"},{"id":33,"grupo":"GRUPO 17","data":"04/01/2027","hora":"12:45","mandante":{"nome":"COSMOPOLITANO SPORTS"},"visitante":{"nome":"MADUREIRA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":34,"grupo":"GRUPO 17","data":"04/01/2027","hora":"15:00","mandante":{"nome":"CLUBE DO REMO"},"visitante":{"nome":"EC ÁGUA SANTA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":97,"grupo":"GRUPO 17","data":"07/01/2027","hora":"12:45","mandante":{"nome":"COSMOPOLITANO SPORTS"},"visitante":{"nome":"EC ÁGUA SANTA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":98,"grupo":"GRUPO 17","data":"07/01/2027","hora":"15:00","mandante":{"nome":"MADUREIRA EC"},"visitante":{"nome":"CLUBE DO REMO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":161,"grupo":"GRUPO 17","data":"10/01/2027","hora":"08:45","mandante":{"nome":"EC ÁGUA SANTA"},"visitante":{"nome":"MADUREIRA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":162,"grupo":"GRUPO 17","data":"10/01/2027","hora":"11:00","mandante":{"nome":"COSMOPOLITANO SPORTS"},"visitante":{"nome":"CLUBE DO REMO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"},{"id":35,"grupo":"GRUPO 18","data":"03/01/2027","hora":"19:00","mandante":{"nome":"SANTOS FC"},"visitante":{"nome":"OLÍMPICA DE ITABAIANA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"19:00"},{"id":36,"grupo":"GRUPO 18","data":"03/01/2027","hora":"21:15","mandante":{"nome":"UNIÃO SÃO JOÃO"},"visitante":{"nome":"PORTO VITÓRIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"21:15"},{"id":99,"grupo":"GRUPO 18","data":"06/01/2027","hora":"15:15","mandante":{"nome":"UNIÃO SÃO JOÃO"},"visitante":{"nome":"OLÍMPICA DE ITABAIANA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:15"},{"id":100,"grupo":"GRUPO 18","data":"06/01/2027","hora":"17:30","mandante":{"nome":"PORTO VITÓRIA FC"},"visitante":{"nome":"SANTOS FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"17:30"},{"id":163,"grupo":"GRUPO 18","data":"09/01/2027","hora":"16:45","mandante":{"nome":"OLÍMPICA DE ITABAIANA"},"visitante":{"nome":"PORTO VITÓRIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"16:45"},{"id":164,"grupo":"GRUPO 18","data":"09/01/2027","hora":"19:00","mandante":{"nome":"UNIÃO SÃO JOÃO"},"visitante":{"nome":"SANTOS FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"19:00"},{"id":37,"grupo":"GRUPO 19","data":"04/01/2027","hora":"12:45","mandante":{"nome":"AA FLAMENGO"},"visitante":{"nome":"EC CAMPO GRANDE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":38,"grupo":"GRUPO 19","data":"04/01/2027","hora":"15:00","mandante":{"nome":"CEARÁ SC"},"visitante":{"nome":"EC XV DE PIRACICABA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":101,"grupo":"GRUPO 19","data":"07/01/2027","hora":"12:45","mandante":{"nome":"EC CAMPO GRANDE"},"visitante":{"nome":"CEARÁ SC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":102,"grupo":"GRUPO 19","data":"07/01/2027","hora":"15:00","mandante":{"nome":"AA FLAMENGO"},"visitante":{"nome":"EC XV DE PIRACICABA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":165,"grupo":"GRUPO 19","data":"10/01/2027","hora":"12:45","mandante":{"nome":"EC XV DE PIRACICABA"},"visitante":{"nome":"EC CAMPO GRANDE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"12:45"},{"id":166,"grupo":"GRUPO 19","data":"10/01/2027","hora":"15:00","mandante":{"nome":"AA FLAMENGO"},"visitante":{"nome":"CEARÁ SC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"},{"id":39,"grupo":"GRUPO 20","data":"04/01/2027","hora":"16:45","mandante":{"nome":"TERCEIRO MILÊNIO"},"visitante":{"nome":"TAILÂNDIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"16:45"},{"id":40,"grupo":"GRUPO 20","data":"04/01/2027","hora":"19:00","mandante":{"nome":"RETRÔ FC"},"visitante":{"nome":"PORTUGUESA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:00"},{"id":103,"grupo":"GRUPO 20","data":"07/01/2027","hora":"16:45","mandante":{"nome":"TERCEIRO MILÊNIO"},"visitante":{"nome":"PORTUGUESA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"16:45"},{"id":104,"grupo":"GRUPO 20","data":"07/01/2027","hora":"19:00","mandante":{"nome":"TAILÂNDIA FC"},"visitante":{"nome":"RETRÔ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:00"},{"id":167,"grupo":"GRUPO 20","data":"10/01/2027","hora":"08:45","mandante":{"nome":"PORTUGUESA SAF"},"visitante":{"nome":"TAILÂNDIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":168,"grupo":"GRUPO 20","data":"10/01/2027","hora":"11:00","mandante":{"nome":"TERCEIRO MILÊNIO"},"visitante":{"nome":"RETRÔ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"},{"id":41,"grupo":"GRUPO 21","data":"03/01/2027","hora":"08:45","mandante":{"nome":"UNIÃO MOGI DAS CRUZES FC"},"visitante":{"nome":"BARRA FC LTDA."},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"08:45"},{"id":42,"grupo":"GRUPO 21","data":"03/01/2027","hora":"11:00","mandante":{"nome":"VASCO DA GAMA SAF"},"visitante":{"nome":"SC CAMAÇARIENSE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"11:00"},{"id":105,"grupo":"GRUPO 21","data":"06/01/2027","hora":"12:45","mandante":{"nome":"UNIÃO MOGI DAS CRUZES FC"},"visitante":{"nome":"SC CAMAÇARIENSE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"12:45"},{"id":106,"grupo":"GRUPO 21","data":"06/01/2027","hora":"15:00","mandante":{"nome":"BARRA FC LTDA."},"visitante":{"nome":"VASCO DA GAMA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"15:00"},{"id":169,"grupo":"GRUPO 21","data":"09/01/2027","hora":"10:30","mandante":{"nome":"UNIÃO MOGI DAS CRUZES FC"},"visitante":{"nome":"VASCO DA GAMA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"10:30"},{"id":170,"grupo":"GRUPO 21","data":"09/01/2027","hora":"12:45","mandante":{"nome":"SC CAMAÇARIENSE"},"visitante":{"nome":"BARRA FC LTDA."},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":43,"grupo":"GRUPO 22","data":"04/01/2027","hora":"12:45","mandante":{"nome":"ITAQUAQUECETUBA AC"},"visitante":{"nome":"SOBRADINHO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":44,"grupo":"GRUPO 22","data":"04/01/2027","hora":"15:00","mandante":{"nome":"AMÉRICA FC SAF"},"visitante":{"nome":"FERROVIÁRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":107,"grupo":"GRUPO 22","data":"07/01/2027","hora":"12:45","mandante":{"nome":"SOBRADINHO EC"},"visitante":{"nome":"AMÉRICA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":108,"grupo":"GRUPO 22","data":"07/01/2027","hora":"15:00","mandante":{"nome":"ITAQUAQUECETUBA AC"},"visitante":{"nome":"FERROVIÁRIA SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":171,"grupo":"GRUPO 22","data":"10/01/2027","hora":"08:45","mandante":{"nome":"FERROVIÁRIA SAF"},"visitante":{"nome":"SOBRADINHO EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":172,"grupo":"GRUPO 22","data":"10/01/2027","hora":"11:00","mandante":{"nome":"ITAQUAQUECETUBA AC"},"visitante":{"nome":"AMÉRICA FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"},{"id":45,"grupo":"GRUPO 23","data":"04/01/2027","hora":"17:15","mandante":{"nome":"SC INTERNACIONAL"},"visitante":{"nome":"INDEPENDÊNCIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"17:15"},{"id":46,"grupo":"GRUPO 23","data":"04/01/2027","hora":"19:30","mandante":{"nome":"EC TAUBATÉ"},"visitante":{"nome":"GA SAMPAIO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:30"},{"id":109,"grupo":"GRUPO 23","data":"07/01/2027","hora":"18:45","mandante":{"nome":"EC TAUBATÉ"},"visitante":{"nome":"INDEPENDÊNCIA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"18:45"},{"id":110,"grupo":"GRUPO 23","data":"07/01/2027","hora":"21:00","mandante":{"nome":"GA SAMPAIO"},"visitante":{"nome":"SC INTERNACIONAL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"21:00"},{"id":173,"grupo":"GRUPO 23","data":"10/01/2027","hora":"16:45","mandante":{"nome":"INDEPENDÊNCIA FC"},"visitante":{"nome":"GA SAMPAIO"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"16:45"},{"id":174,"grupo":"GRUPO 23","data":"10/01/2027","hora":"19:00","mandante":{"nome":"EC TAUBATÉ"},"visitante":{"nome":"SC INTERNACIONAL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"19:00"},{"id":47,"grupo":"GRUPO 24","data":"04/01/2027","hora":"12:45","mandante":{"nome":"ATLÉTICO GUARATINGUETÁ SAF"},"visitante":{"nome":"RIO GRANDE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":48,"grupo":"GRUPO 24","data":"04/01/2027","hora":"15:00","mandante":{"nome":"VILA NOVA FC"},"visitante":{"nome":"SÃO JOSÉ EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":111,"grupo":"GRUPO 24","data":"07/01/2027","hora":"12:45","mandante":{"nome":"RIO GRANDE SAF"},"visitante":{"nome":"VILA NOVA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":112,"grupo":"GRUPO 24","data":"07/01/2027","hora":"15:00","mandante":{"nome":"ATLÉTICO GUARATINGUETÁ SAF"},"visitante":{"nome":"SÃO JOSÉ EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":175,"grupo":"GRUPO 24","data":"10/01/2027","hora":"08:45","mandante":{"nome":"SÃO JOSÉ EC SAF"},"visitante":{"nome":"RIO GRANDE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":176,"grupo":"GRUPO 24","data":"10/01/2027","hora":"11:00","mandante":{"nome":"ATLÉTICO GUARATINGUETÁ SAF"},"visitante":{"nome":"VILA NOVA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"},{"id":49,"grupo":"GRUPO 25","data":"05/01/2027","hora":"18:45","mandante":{"nome":"SANTA CRUZ FC"},"visitante":{"nome":"FC CASCAVEL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"18:45"},{"id":50,"grupo":"GRUPO 25","data":"05/01/2027","hora":"21:00","mandante":{"nome":"SE PALMEIRAS"},"visitante":{"nome":"PINHEIRO AC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"21:00"},{"id":113,"grupo":"GRUPO 25","data":"08/01/2027","hora":"18:45","mandante":{"nome":"PINHEIRO AC"},"visitante":{"nome":"SANTA CRUZ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"18:45"},{"id":114,"grupo":"GRUPO 25","data":"08/01/2027","hora":"21:00","mandante":{"nome":"SE PALMEIRAS"},"visitante":{"nome":"FC CASCAVEL"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"21:00"},{"id":177,"grupo":"GRUPO 25","data":"11/01/2027","hora":"16:45","mandante":{"nome":"FC CASCAVEL"},"visitante":{"nome":"PINHEIRO AC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"11/01/2027","hora_realizacao":"16:45"},{"id":178,"grupo":"GRUPO 25","data":"11/01/2027","hora":"19:00","mandante":{"nome":"SE PALMEIRAS"},"visitante":{"nome":"SANTA CRUZ FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"11/01/2027","hora_realizacao":"19:00"},{"id":51,"grupo":"GRUPO 26","data":"04/01/2027","hora":"16:45","mandante":{"nome":"EC JUVENTUDE"},"visitante":{"nome":"FLUMINENSE DE FEIRA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"16:45"},{"id":52,"grupo":"GRUPO 26","data":"04/01/2027","hora":"19:00","mandante":{"nome":"SFERA SAF"},"visitante":{"nome":"SÃO PAULO FC DO AMAPÁ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:00"},{"id":115,"grupo":"GRUPO 26","data":"07/01/2027","hora":"16:45","mandante":{"nome":"SÃO PAULO FC DO AMAPÁ"},"visitante":{"nome":"EC JUVENTUDE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"16:45"},{"id":116,"grupo":"GRUPO 26","data":"07/01/2027","hora":"19:00","mandante":{"nome":"SFERA SAF"},"visitante":{"nome":"FLUMINENSE DE FEIRA FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:00"},{"id":179,"grupo":"GRUPO 26","data":"10/01/2027","hora":"15:00","mandante":{"nome":"FLUMINENSE DE FEIRA FC"},"visitante":{"nome":"SÃO PAULO FC DO AMAPÁ"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"},{"id":180,"grupo":"GRUPO 26","data":"10/01/2027","hora":"17:15","mandante":{"nome":"SFERA SAF"},"visitante":{"nome":"EC JUVENTUDE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"17:15"},{"id":53,"grupo":"GRUPO 27","data":"04/01/2027","hora":"18:45","mandante":{"nome":"OSASCO SPORTING"},"visitante":{"nome":"BATALHÃO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"18:45"},{"id":54,"grupo":"GRUPO 27","data":"04/01/2027","hora":"21:00","mandante":{"nome":"FLUMINENSE FC"},"visitante":{"nome":"NACIONAL FAST CLUBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"21:00"},{"id":117,"grupo":"GRUPO 27","data":"07/01/2027","hora":"19:00","mandante":{"nome":"BATALHÃO FC"},"visitante":{"nome":"FLUMINENSE FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"19:00"},{"id":118,"grupo":"GRUPO 27","data":"07/01/2027","hora":"21:15","mandante":{"nome":"OSASCO SPORTING"},"visitante":{"nome":"NACIONAL FAST CLUBE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"21:15"},{"id":181,"grupo":"GRUPO 27","data":"10/01/2027","hora":"08:45","mandante":{"nome":"NACIONAL FAST CLUBE"},"visitante":{"nome":"BATALHÃO FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":182,"grupo":"GRUPO 27","data":"10/01/2027","hora":"11:00","mandante":{"nome":"OSASCO SPORTING"},"visitante":{"nome":"FLUMINENSE FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"},{"id":55,"grupo":"GRUPO 28","data":"04/01/2027","hora":"16:45","mandante":{"nome":"AD CENTRO OLÍMPICO"},"visitante":{"nome":"SAMPAIO CORRÊA FE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"16:45"},{"id":56,"grupo":"GRUPO 28","data":"04/01/2027","hora":"19:00","mandante":{"nome":"CRB"},"visitante":{"nome":"AA PORTUGUESA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"19:00"},{"id":119,"grupo":"GRUPO 28","data":"07/01/2027","hora":"18:45","mandante":{"nome":"SAMPAIO CORRÊA FE"},"visitante":{"nome":"CRB"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"18:45"},{"id":120,"grupo":"GRUPO 28","data":"07/01/2027","hora":"21:00","mandante":{"nome":"AD CENTRO OLÍMPICO"},"visitante":{"nome":"AA PORTUGUESA"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"21:00"},{"id":183,"grupo":"GRUPO 28","data":"10/01/2027","hora":"15:00","mandante":{"nome":"AA PORTUGUESA"},"visitante":{"nome":"SAMPAIO CORRÊA FE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"},{"id":184,"grupo":"GRUPO 28","data":"10/01/2027","hora":"17:15","mandante":{"nome":"AD CENTRO OLÍMPICO"},"visitante":{"nome":"CRB"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"17:15"},{"id":57,"grupo":"GRUPO 29","data":"04/01/2027","hora":"08:45","mandante":{"nome":"NACIONAL AC"},"visitante":{"nome":"PATRIOTAS FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"08:45"},{"id":58,"grupo":"GRUPO 29","data":"04/01/2027","hora":"11:00","mandante":{"nome":"SPORT RECIFE"},"visitante":{"nome":"SÃO BERNARDO FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"11:00"},{"id":121,"grupo":"GRUPO 29","data":"07/01/2027","hora":"12:45","mandante":{"nome":"NACIONAL AC"},"visitante":{"nome":"SÃO BERNARDO FC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":122,"grupo":"GRUPO 29","data":"07/01/2027","hora":"15:00","mandante":{"nome":"PATRIOTAS FC"},"visitante":{"nome":"SPORT RECIFE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":185,"grupo":"GRUPO 29","data":"10/01/2027","hora":"12:45","mandante":{"nome":"SÃO BERNARDO FC SAF"},"visitante":{"nome":"PATRIOTAS FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"12:45"},{"id":186,"grupo":"GRUPO 29","data":"10/01/2027","hora":"15:00","mandante":{"nome":"NACIONAL AC"},"visitante":{"nome":"SPORT RECIFE"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"15:00"},{"id":59,"grupo":"GRUPO 30","data":"03/01/2027","hora":"12:45","mandante":{"nome":"CA JUVENTUS"},"visitante":{"nome":"CANAÃ EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"12:45"},{"id":60,"grupo":"GRUPO 30","data":"03/01/2027","hora":"15:00","mandante":{"nome":"CRICIÚMA EC"},"visitante":{"nome":"EC SÃO BERNARDO SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"03/01/2027","hora_realizacao":"15:00"},{"id":123,"grupo":"GRUPO 30","data":"06/01/2027","hora":"08:45","mandante":{"nome":"CANAÃ EC"},"visitante":{"nome":"CRICIÚMA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"08:45"},{"id":124,"grupo":"GRUPO 30","data":"06/01/2027","hora":"11:00","mandante":{"nome":"CA JUVENTUS"},"visitante":{"nome":"EC SÃO BERNARDO SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"06/01/2027","hora_realizacao":"11:00"},{"id":187,"grupo":"GRUPO 30","data":"09/01/2027","hora":"12:45","mandante":{"nome":"EC SÃO BERNARDO SAF"},"visitante":{"nome":"CANAÃ EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"12:45"},{"id":188,"grupo":"GRUPO 30","data":"09/01/2027","hora":"15:00","mandante":{"nome":"CA JUVENTUS"},"visitante":{"nome":"CRICIÚMA EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"09/01/2027","hora_realizacao":"15:00"},{"id":61,"grupo":"GRUPO 31","data":"05/01/2027","hora":"15:00","mandante":{"nome":"CRUZEIRO EC SAF"},"visitante":{"nome":"TREZE FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"15:00"},{"id":62,"grupo":"GRUPO 31","data":"05/01/2027","hora":"17:15","mandante":{"nome":"EC SANTO ANDRÉ"},"visitante":{"nome":"AMADENSE EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"05/01/2027","hora_realizacao":"17:15"},{"id":125,"grupo":"GRUPO 31","data":"08/01/2027","hora":"16:45","mandante":{"nome":"EC SANTO ANDRÉ"},"visitante":{"nome":"TREZE FC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"16:45"},{"id":126,"grupo":"GRUPO 31","data":"08/01/2027","hora":"19:00","mandante":{"nome":"AMADENSE EC"},"visitante":{"nome":"CRUZEIRO EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"08/01/2027","hora_realizacao":"19:00"},{"id":189,"grupo":"GRUPO 31","data":"11/01/2027","hora":"18:45","mandante":{"nome":"TREZE FC"},"visitante":{"nome":"AMADENSE EC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"11/01/2027","hora_realizacao":"18:45"},{"id":190,"grupo":"GRUPO 31","data":"11/01/2027","hora":"21:00","mandante":{"nome":"EC SANTO ANDRÉ"},"visitante":{"nome":"CRUZEIRO EC SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"11/01/2027","hora_realizacao":"21:00"},{"id":63,"grupo":"GRUPO 32","data":"04/01/2027","hora":"12:45","mandante":{"nome":"IBRACHINA FC"},"visitante":{"nome":"PAYSANDU SC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"12:45"},{"id":64,"grupo":"GRUPO 32","data":"04/01/2027","hora":"15:00","mandante":{"nome":"ATLÉTICO GOIANIENSE SAF"},"visitante":{"nome":"BRASILIENSE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":1},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"04/01/2027","hora_realizacao":"15:00"},{"id":127,"grupo":"GRUPO 32","data":"07/01/2027","hora":"12:45","mandante":{"nome":"PAYSANDU SC"},"visitante":{"nome":"ATLÉTICO GOIANIENSE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"12:45"},{"id":128,"grupo":"GRUPO 32","data":"07/01/2027","hora":"15:00","mandante":{"nome":"IBRACHINA FC"},"visitante":{"nome":"BRASILIENSE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":2},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"07/01/2027","hora_realizacao":"15:00"},{"id":191,"grupo":"GRUPO 32","data":"10/01/2027","hora":"08:45","mandante":{"nome":"BRASILIENSE SAF"},"visitante":{"nome":"PAYSANDU SC"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"08:45"},{"id":192,"grupo":"GRUPO 32","data":"10/01/2027","hora":"11:00","mandante":{"nome":"IBRACHINA FC"},"visitante":{"nome":"ATLÉTICO GOIANIENSE SAF"},"placar":null,"status":"AGENDADO","estadio":"","rodada":{"numero":3},"placar_oficial_mandante":null,"placar_oficial_visitante":null,"data_realizacao":"10/01/2027","hora_realizacao":"11:00"}],"total_jogos":192,"atualizado_em":"2026-12-16"};

  fonte = 'Federação Paulista de Futebol';
  nome = 'Copinha Sil 2027';

grupos = dadosCopinha.grupos || [];

// ==========================================
// COPINHA 2027 - DADOS OFICIAIS DO GE
// ==========================================
try {
  const urlGE =
    'https://ge.globo.com/futebol/copa-sp-de-futebol-junior/';

  const respostaGE = await fetch(urlGE, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'text/html,application/xhtml+xml'
    }
  });

  if (!respostaGE.ok) {
    throw new Error(`GE respondeu HTTP ${respostaGE.status}`);
  }

  const htmlGE = await respostaGE.text();

  const trechoContexto = htmlGE.match(
    /<script id="tabela-context" type="application\/json">\s*([\s\S]*?)\s*<\/script>/
  );

  if (!trechoContexto) {
    throw new Error('Dados da tabela não encontrados no HTML do GE.');
  }

  const contextoGE = JSON.parse(trechoContexto[1]);

  const dadosTabela =
    contextoGE.getTableResource?.body?.resource || {};

  const dadosClassificacao =
    contextoGE.getStandingData?.body?.standings || {};

  const dadosPartidas =
    contextoGE.getMatchListData?.body?.matches || [];

  if (Number(dadosTabela.edicaoId) !== 7358) {
    throw new Error('O GE retornou uma edição diferente da Copinha 2027.');
  }

  const normalizar = nome =>
    String(nome || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\b(saf|fc|ec|sc|ac|ca|se|af|f|clube|associacao|esporte|esporte clube|ltda)\b/g, '')
      .replace(/[^a-z0-9]/g, '');

 
  const clubesGE = new Map();

  // CADASTRA OS CLUBES E ESCUDOS RECEBIDOS DO GE
  function registrarClubeGE(clube) {
    if (!clube) return;

    const dadosClube = {
      nome: clube.popularName || clube.name || '',
      escudo: clube.badge || '',
      slug: clube.slug || '',
      estatisticas: {}
    };

    const nomes = [
      clube.popularName,
      clube.name,
      clube.slug,
      clube.abbreviation
    ];

    nomes.forEach(nome => {
      const chave = normalizar(nome);
      if (chave) clubesGE.set(chave, dadosClube);
    });

    return dadosClube;
  }

  // CLUBES E ESCUDOS DA CLASSIFICAÇÃO DO GE
  (dadosClassificacao.multisportStandings || []).forEach(fase => {
    (fase.standing || []).forEach(grupoGE => {
      (grupoGE.ratings || []).forEach(item => {
        const clube = item.contestant?.contestantData;
        if (!clube) return;

        const dadosClube = registrarClubeGE(clube);
        if (!dadosClube) return;

        (item.standingColumns || []).forEach(coluna => {
          dadosClube.estatisticas[coluna.slug] =
            Number(coluna.value) || 0;
        });
      });
    });
  });

  
  // APELIDOS DOS CLUBES NA COPINHA
  const aliasesEscudosCopinha = {
    'PAULISTANO FC': 'Paulistano-MT',
    'GRÊMIO FBPA': 'Grêmio',
    'OLÍMPIA FC': 'Olímpia-SP',
    'RED BULL BRAGANTINO': 'Bragantino',
    'A CHAPECOENSE F': 'Chapecoense',
    'SAF CFA TIROL': 'Tirol',
    'SC CORINTHIANS PTA': 'Corinthians',
    'AA PONTE PRETA': 'Ponte Preta',
    'AA FRANCANA': 'Francana',
    'GRÊMIO NOVORIZONTINO': 'Novorizontino',
    'COMERCIAL FC (TIETÊ)': 'Comercial de Tietê',
    'COMERCIAL FC RP': 'Comercial-SP',
    'CE UNIÃO / ABC': 'União ABC',
    'GRÊMIO SÃO-CARLENSE': 'São-Carlense',
    'AA FLAMENGO': 'Flamengo-SP',
    'UNIÃO MOGI DAS CRUZES FC': 'União Mogi',
    'VASCO DA GAMA SAF': 'Vasco',
    'GA SAMPAIO': 'GAS',
    'SÃO PAULO FC DO AMAPÁ': 'São Paulo-AP',
    'AA PORTUGUESA': 'Portuguesa',
    'SPORT RECIFE': 'Sport',
    'CA JUVENTUS': 'Juventus-SP',
    'RIO BRANCO AC SAF': 'Rio Branco-ES',
    'PINHEIRO AC': 'Pinheiro-MA',
    'AD CENTRO OLÍMPICO': 'Centro Olímpico',
    'SAMPAIO CORRÊA FE': 'Sampaio Corrêa-RJ',
    'NACIONAL AC': 'Nacional-SP'
  };

  // CADASTRA APELIDOS NO MAPA
  Object.entries(aliasesEscudosCopinha).forEach(([nomeCopinha, nomeGE]) => {
    const clubeGE = clubesGE.get(normalizar(nomeGE));

    if (clubeGE?.escudo) {
      clubesGE.set(normalizar(nomeCopinha), clubeGE);
    }
  });

  // BUSCA O CLUBE PELO NOME OU APELIDO
  
  function buscarClubeGE(nome, numeroGrupo = null) {
  const chave = normalizar(nome);

  if (!chave) return null;

  const clubesPorGrupo = {
    2: {
      america: 'America-RJ'
    },
    3: {
      america: 'América-SP'
    },
    7: {
      america: 'América-RN'
    },
    14: {
      botafogosa: 'Botafogo'
    },
    22: {
      america: 'América-MG',
      itaquaquecetuba: 'IAC'
    }
  };

  const nomePorGrupo = clubesPorGrupo[numeroGrupo]?.[chave];

  if (nomePorGrupo) {
    return clubesGE.get(normalizar(nomePorGrupo)) || null;
  }

  if (clubesGE.has(chave)) {
    return clubesGE.get(chave);
  }

  const nomeGE = aliasesEscudosCopinha[
    String(nome || '').trim().toUpperCase()
  ];

  if (nomeGE) {
    return clubesGE.get(normalizar(nomeGE)) || null;
  }

  return null;
}
  // DIAGNÓSTICO DOS ESCUDOS
  let clubesEncontrados = 0;
  let clubesSemCorrespondencia = [];

  grupos.forEach(grupo => {
    (grupo.classificacao || []).forEach(clube => {
     const numeroGrupo = Number(
  String(grupo.nome || '').match(/\d+/)?.[0]
);

const dadosClube = buscarClubeGE(
  clube.nome_popular || clube.nome,
  numeroGrupo
);

      if (dadosClube?.escudo) {
        clubesEncontrados++;
      } else {
        clubesSemCorrespondencia.push(
          clube.nome_popular || clube.nome
        );
      }
    });
  });

 // ATUALIZA ESCUDOS E CLASSIFICAÇÃO
grupos.forEach(grupo => {
  const numeroGrupo = Number(
    String(grupo.nome || '').match(/\d+/)?.[0]
  );

  // ATUALIZA ESCUDOS E ESTATÍSTICAS DA CLASSIFICAÇÃO
  (grupo.classificacao || []).forEach(clube => {
    const dadosClube = buscarClubeGE(
      clube.nome_popular || clube.nome,
      numeroGrupo
    );

    if (!dadosClube) return;

    if (dadosClube.escudo) {
      clube.escudo = dadosClube.escudo;
    }

    const stats = dadosClube.estatisticas;

    clube.pontos = stats.pontos ?? clube.pontos;
    clube.jogos = stats.jogos ?? clube.jogos;
    clube.vitorias = stats.vitorias ?? clube.vitorias;
    clube.empates = stats.empates ?? clube.empates;
    clube.derrotas = stats.derrotas ?? clube.derrotas;
    clube.saldo_gols = stats['saldo-de-gols'] ?? clube.saldo_gols;
    clube.gols_pro = stats['gols-pro'] ?? clube.gols_pro;
    clube.gols_contra = stats['gols-contra'] ?? clube.gols_contra;
  });

  // ATUALIZA ESCUDOS DOS JOGOS
  (grupo.jogos || []).forEach(jogo => {
    const casa = buscarClubeGE(
      jogo.mandante?.nome,
      numeroGrupo
    );

    const fora = buscarClubeGE(
      jogo.visitante?.nome,
      numeroGrupo
    );

    if (casa?.escudo && jogo.mandante) {
      jogo.mandante.escudo = casa.escudo;
    }

    if (fora?.escudo && jogo.visitante) {
      jogo.visitante.escudo = fora.escudo;
    }
  });
});
  
  // JOGOS DISPONIBILIZADOS PELO GE
  const jogosGE = [];

  dadosPartidas.forEach(rodadaGE => {
    (rodadaGE.items || []).forEach(grupoGE => {
      (grupoGE.events || []).forEach(evento => {
        if (evento.match) {
          jogosGE.push({
            grupo: grupoGE.groupName || '',
            partida: evento.match
          });
        }
      });
    });
  });

  // ATUALIZA DATAS, HORÁRIOS, ESTÁDIOS E PLACARES
  jogosGE.forEach(({ grupo: nomeGrupo, partida }) => {
    const numeroGrupo = Number(
      String(nomeGrupo).match(/\d+/)?.[0]
    );

    const grupo = grupos.find(g =>
      Number(String(g.nome).match(/\d+/)?.[0]) === numeroGrupo
    );

    if (!grupo) return;

    const primeiro = partida.firstContestant || {};
    const segundo = partida.secondContestant || {};

    const chaveCasa = normalizar(primeiro.popularName || primeiro.name);
    const chaveFora = normalizar(segundo.popularName || segundo.name);

    const jogo = (grupo.jogos || []).find(j => {
      const casa = normalizar(j.mandante?.nome);
      const fora = normalizar(j.visitante?.nome);

      return casa === chaveCasa && fora === chaveFora;
    });

    if (!jogo) return;

    if (primeiro.badge) jogo.mandante.escudo = primeiro.badge;
    if (segundo.badge) jogo.visitante.escudo = segundo.badge;

    if (partida.startDate) {
      const [ano, mes, dia] = partida.startDate.split('-');
      jogo.data = `${dia}/${mes}/${ano}`;
      jogo.data_realizacao = partida.startDate;
    }

    if (partida.startHour) {
      jogo.hora = partida.startHour.slice(0, 5);
      jogo.hora_realizacao = jogo.hora;
    }

    if (partida.location?.popularName) {
      jogo.estadio = partida.location.popularName;
    }

    const placarCasa = partida.scoreboard?.home;
    const placarFora = partida.scoreboard?.away;

    if (placarCasa !== null && placarCasa !== undefined &&
        placarFora !== null && placarFora !== undefined) {
      jogo.placar = `${placarCasa} x ${placarFora}`;
      jogo.placar_oficial_mandante = Number(placarCasa);
      jogo.placar_oficial_visitante = Number(placarFora);
    }

    if (partida.moment === 'FINISHED') {
      jogo.status = 'FINALIZADO';
    } else if (partida.moment === 'LIVE') {
      jogo.status = 'EM ANDAMENTO';
    }
  });
// COMPLETAR ESCUDOS DA CLASSIFICAÇÃO
// USANDO OS ESCUDOS RECEBIDOS NOS JOGOS DO GE.

const escudosPorClube = new Map();

grupos.forEach(grupo => {

  (grupo.jogos || []).forEach(jogo => {

    const mandante = jogo.mandante || {};
    const visitante = jogo.visitante || {};

    if (mandante.escudo) {
      escudosPorClube.set(
        normalizar(mandante.nome),
        mandante.escudo
      );
    }

    if (visitante.escudo) {
      escudosPorClube.set(
        normalizar(visitante.nome),
        visitante.escudo
      );
    }

  });

});

grupos.forEach(grupo => {

  (grupo.classificacao || []).forEach(equipe => {

    const chave = normalizar(
      equipe.nome_popular || equipe.nome
    );

    if (!equipe.escudo && escudosPorClube.has(chave)) {
      equipe.escudo = escudosPorClube.get(chave);
    }

  });

});
  console.log('[COPINHA GE] Integração concluída:', {
    clubes_encontrados_na_classificacao: clubesEncontrados,
clubes_sem_correspondencia: clubesSemCorrespondencia,
   nomes_clubes_ge_completos: [...new Set(
  [...clubesGE.values()].map(c => c.nome)
)].join(' | '),
    
    edicao: dadosTabela.edicaoId,
    grupos: grupos.length,
    clubes_com_escudo: new Set(
      [...clubesGE.values()].filter(c => c.escudo).map(c => c.slug)
    ).size,
    jogos_recebidos_do_GE: jogosGE.length
  });

} catch (erroGE) {
  console.warn(
    '[COPINHA GE] Não foi possível atualizar os dados:',
    erroGE.message
  );
}
classificacao = [];
  rodadaFinal = null;

  dadosOriginais = {
    temporada: '2027',
    fase: 'Primeira fase',
    total_grupos: grupos.length,
    total_jogos: jogos.length,
    documento_oficial:
      'https://futebolpaulista.com.br/Repositorio/Noticia/33717/33717_15122026192424_0.pdf'
  };
}

else if (chave === 'brasileirao-a') {
  const caminhoJogos = rodada
  ? `/api/ge-serie-a-jogos?rodada=${encodeURIComponent(rodada)}`
  : '/api/ge-serie-a-jogos';
    
const [tabela, retornoJogos] = await Promise.all([
  consultarAPI('/api/serie-a'),
  consultarAPI(caminhoJogos)
]);
      
 rodadaFinal = Number(retornoJogos.rodada || rodada) || null;
      
      fonte = 'GE Globo';
      nome = 'Brasileirão Série A';

      classificacao = tabela.tables || [];

      jogos = (retornoJogos.jogos || []).map(jogo => {
        const temPlacar =
          jogo.mandante?.gols != null &&
          jogo.visitante?.gols != null;

        return {
          id: jogo.id,
          date: jogo.data ? jogo.data.split('T')[0] : '',
          time: jogo.hora || '',
          status: jogo.encerrado
            ? 'finished'
            : temPlacar
              ? 'live'
              : 'scheduled',
          homeTeam: {
            name: jogo.mandante?.nome || '',
            badge: jogo.mandante?.escudo || ''
          },
          awayTeam: {
            name: jogo.visitante?.nome || '',
            badge: jogo.visitante?.escudo || ''
          },
          score: temPlacar
            ? {
                home: Number(jogo.mandante.gols),
                away: Number(jogo.visitante.gols)
              }
            : null,
          venue: jogo.estadio || ''
        };
      });

      dadosOriginais = {
        classificacao: tabela,
        jogos: retornoJogos
      };
    }

    else if (chave === 'brasileirao-c') {
      const dados = await consultarAPI(
        `/api/serie-c-jogos?rodada=${encodeURIComponent(rodada)}`
      );

      fonte = 'CBF';
      nome = 'Brasileirão Série C';
      grupos = dados.grupos || {};
      jogos = Object.values(grupos).flat();
      dadosOriginais = dados;
          }
    else if (chave === 'brasileirao-b') {
     const urlRodadaB = numero =>
  `https://api.globoesporte.globo.com/tabela/009b5a68-dd09-46b8-95b3-293a2d494366/fase/brasileiro-serie-b-2026-fase-unica/rodada/${String(numero).padStart(2, '0')}/jogos/`;

const consultarRodadaB = async numero => {
  const resposta = await fetch(urlRodadaB(numero));

  if (!resposta.ok) {
    throw new Error(`GE retornou erro ${resposta.status} na rodada ${numero}.`);
  }

  const jogos = await resposta.json();

  if (!Array.isArray(jogos) || !jogos.length) {
    throw new Error(`Jogos não encontrados na rodada ${numero}.`);
  }

  return jogos;
};

const rodadaLiberadaB = partidas => {
  const encerrados = partidas.filter(
    jogo => jogo.transmissao?.broadcast?.id === 'ENCERRADA'
  );

  const pendentes = partidas.filter(
    jogo => jogo.transmissao?.broadcast?.id !== 'ENCERRADA'
  );

  if (!pendentes.length) return true;
  if (encerrados.length < 2) return false;

  const datas = encerrados
    .map(jogo => Date.parse(jogo.data_realizacao))
    .filter(Number.isFinite)
    .sort((a, b) => a - b);

  if (datas.length < 2) return false;

  const meio = Math.floor(datas.length / 2);

  const mediana = datas.length % 2
    ? datas[meio]
    : (datas[meio - 1] + datas[meio]) / 2;

  return pendentes.every(jogo => {
    const data = Date.parse(jogo.data_realizacao);

    return Number.isFinite(data) &&
      data > mediana + (14 * 24 * 60 * 60 * 1000);
  });
};

let numeroRodada;
let listaGE;

if (rodada !== '') {
  numeroRodada = Number(rodada);

  if (!Number.isInteger(numeroRodada) || numeroRodada < 1 || numeroRodada > 38) {
    throw new Error('Rodada inválida. Escolha de 1 a 38.');
  }

  listaGE = await consultarRodadaB(numeroRodada);

} else {
  const todasRodadasB = [];

for (let i = 1; i <= 38; i++) {
  if (i > 1) {
    await new Promise(resolve => setTimeout(resolve, 250));
  }

  const partidas = await consultarRodadaB(i);
  todasRodadasB.push(partidas);

  // Para quando encontrar a primeira rodada ainda não liberada
  if (!rodadaLiberadaB(partidas)) {
    break;
  }
}

  const indiceAtual = todasRodadasB.findIndex(
    partidas => !rodadaLiberadaB(partidas)
  );

numeroRodada = indiceAtual === -1 ? 38 : indiceAtual + 1;

// MOSTRAR SOMENTE OS JOGOS DA RODADA VIGENTE
listaGE = todasRodadasB[numeroRodada - 1] || [];

if (!listaGE.length) {
  throw new Error(
    `Não foram encontrados jogos para a rodada ${numeroRodada} da Série B.`
  );
}
   
rodadaFinal = numeroRodada;
 
let dadosTabela = { tables: [] };

try {
  const respostaPagina = await fetch(
    'https://ge.globo.com/futebol/brasileirao-serie-b/',
    {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'text/html,application/xhtml+xml'
      }
    }
  );

  if (!respostaPagina.ok) {
    throw new Error(`GE retornou HTTP ${respostaPagina.status}`);
  }

  const htmlPagina = await respostaPagina.text();

  const scriptReact = [
    ...htmlPagina.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
  ].find(item => /\bid=["']scriptReact["']/i.test(item[1]));

  if (!scriptReact) {
    throw new Error('scriptReact não encontrado na página da Série B.');
  }

  const script = scriptReact[2];
  const marcador = /\b(?:const|let|var)\s+classificacao\s*=\s*/.exec(script);

  if (!marcador) {
    throw new Error('Variável classificacao não encontrada no GE Série B.');
  }

  const inicio = marcador.index + marcador[0].length;
  const abertura = script[inicio];

  if (abertura !== '{' && abertura !== '[') {
    throw new Error('Formato inesperado dos dados de classificação do GE.');
  }

  let nivel = 0;
  let dentroString = false;
  let escape = false;
  let jsonTabela = '';

  for (let i = inicio; i < script.length; i++) {
    const c = script[i];

    if (dentroString) {
      if (escape) escape = false;
      else if (c === '\\') escape = true;
      else if (c === '"') dentroString = false;
      continue;
    }

    if (c === '"') {
      dentroString = true;
      continue;
    }

    if (c === '{' || c === '[') nivel++;
    else if (c === '}' || c === ']') nivel--;

    if (nivel === 0) {
      jsonTabela = script.slice(inicio, i + 1);
      break;
    }
  }

  if (!jsonTabela) {
    throw new Error('JSON da classificação do GE está incompleto.');
  }

  const tabelaGE = JSON.parse(jsonTabela);

  const resourceId =
    script.match(/tUUID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1] ||
    htmlPagina.match(/RESOURCE_ID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1];

 const slugTabela = 'brasileiro-serie-b-2026-fase-unica';
  
  if (!resourceId) {
    throw new Error('Identificador da tabela da Série B não encontrado no GE.');
  }

  const urlClassificacao =
    `https://api.globoesporte.globo.com/tabela/${resourceId}/fase/${encodeURIComponent(slugTabela)}/classificacao/`;

  const respostaClassificacao = await fetch(urlClassificacao, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json'
    }
  });

  if (!respostaClassificacao.ok) {
    throw new Error(`API de classificação do GE respondeu HTTP ${respostaClassificacao.status}.`);
  }

  const dadosClassificacaoGE = await respostaClassificacao.json();
console.error(
  '[DEBUG CLASSIFICAÇÃO SÉRIE B]',
  JSON.stringify(dadosClassificacaoGE).slice(0, 5000)
);
  const listaClassificacao = Array.isArray(dadosClassificacaoGE.classificacao)
    ? dadosClassificacaoGE.classificacao
    : Array.isArray(dadosClassificacaoGE)
      ? dadosClassificacaoGE
      : [];

  if (!listaClassificacao.length) {
    throw new Error('A API do GE não retornou equipes na classificação da Série B.');
  }

  dadosTabela = {
    tables: [{
      name: 'CLASSIFICAÇÃO',
      entries: listaClassificacao.map((item, indice) => ({
        position: item.ordem ?? item.posicao ?? indice + 1,
        team: {
          name: item.nome_popular || item.nome || item.time?.nome || '',
          badge: item.escudo || item.time?.escudo || ''
        },
        points: item.pontos ?? 0,
        matches: item.jogos ?? item.partidas ?? 0,
        wins: item.vitorias ?? 0,
        draws: item.empates ?? 0,
        losses: item.derrotas ?? 0,
        goalsFor: item.gols_pro ?? item.gols_marcados ?? 0,
        goalsAgainst: item.gols_contra ?? item.gols_sofridos ?? 0,
        goalDifference: item.saldo_gols ?? item.saldo ?? 0,
        efficiency: item.aproveitamento ?? 0
      }))
    }]
  };

} catch (erroTabela) {
  console.error('Erro classificação GE Série B:', erroTabela.message);
}


      fonte = 'GE Globo';
      nome = 'Brasileirão Série B';
      classificacao = dadosTabela.tables || [];

      jogos = listaGE.map(jogo => {
        const mandante = jogo.equipes?.mandante || {};
        const visitante = jogo.equipes?.visitante || {};
if (jogo.placar_penaltis_mandante != null ||
    jogo.placar_penaltis_visitante != null) {
  console.log('[COPA - DADOS DE PÊNALTIS]', jogo);
}
        
        const temPlacar =
          jogo.placar_oficial_mandante != null &&
          jogo.placar_oficial_visitante != null;

        return {
          id: jogo.id,
          date: jogo.data_realizacao
            ? jogo.data_realizacao.split('T')[0]
            : '',
          time: jogo.hora_realizacao || '',
         status: jogo.transmissao?.broadcast?.id === 'ENCERRADA'
  ? 'finished'
  : jogo.jogo_ja_comecou
    ? 'live'
    : 'scheduled',
          homeTeam: {
            name: mandante.nome_popular || '',
            badge: mandante.escudo || ''
          },
          awayTeam: {
            name: visitante.nome_popular || '',
            badge: visitante.escudo || ''
          },
          score: temPlacar
            ? {
                home: Number(jogo.placar_oficial_mandante),
                away: Number(jogo.placar_oficial_visitante)
              }
            : null,
          venue: jogo.sede?.nome_popular || ''
        };
      });

// PLAYOFFS DE ACESSO — BUSCA AUTOMÁTICA NO GE
let jogosPlayoffGE = [];

try {
  // Busca a página oficial para descobrir os identificadores reais
  const pagina = await fetch(
    'https://ge.globo.com/futebol/brasileirao-serie-b/',
    {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    }
  );

  if (!pagina.ok) {
    throw new Error('Não foi possível consultar a página do GE.');
  }

  const htmlPlayoff = await pagina.text();

  // Identificadores das tabelas encontrados na página
  const idsEncontrados = [
    '009b5a68-dd09-46b8-95b3-293a2d494366',
    ...(htmlPlayoff.match(
      /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi
    ) || [])
  ];

  const ids = [...new Set(idsEncontrados)];

  // Descobre os nomes das fases de playoff na página
  const slugsEncontrados = [
    ...(htmlPlayoff.match(
      /[a-z0-9-]*playoff[a-z0-9-]*/gi
    ) || []),
    'brasileiro-serie-b-2026-playoff-de-acesso',
    'playoff-de-acesso'
  ];

  const fases = [...new Set(slugsEncontrados)];

  const encontrados = new Map();

  function extrairJogos(objeto) {
    if (!objeto) return;

    if (Array.isArray(objeto)) {
      for (const item of objeto) {
        if (item?.equipes?.mandante &&
            item?.equipes?.visitante) {
          encontrados.set(String(item.id), item);
        } else {
          extrairJogos(item);
        }
      }
      return;
    }

    if (typeof objeto === 'object') {
      for (const valor of Object.values(objeto)) {
        extrairJogos(valor);
      }
    }
  }

  for (const id of ids.slice(0, 5)) {
    for (const fase of fases.slice(0, 10)) {
      for (const rodadaPlayoff of ['01', '02']) {
        try {
          const url =
            `https://api.globoesporte.globo.com/tabela/${id}/fase/${fase}/rodada/${rodadaPlayoff}/jogos/`;

          const resposta = await fetch(url, {
            headers: {
              'User-Agent': 'Mozilla/5.0',
              'Accept': 'application/json'
            }
          });

          if (!resposta.ok) continue;

          const dados = await resposta.json();
          extrairJogos(dados);

        } catch (erro) {
          console.warn('[GE PLAYOFF]', erro.message);
        }
      }
    }
  }

  jogosPlayoffGE = [...encontrados.values()];

  console.log('[GE PLAYOFFS ENCONTRADOS]', {
    total: jogosPlayoffGE.length,
    jogos: jogosPlayoffGE
  });

} catch (erro) {
  console.error('[ERRO PLAYOFFS]', erro);
}

// Converte para o formato utilizado pelo BID
const jogosPlayoffFormatados = jogosPlayoffGE.map(jogo => {
  const mandante = jogo.equipes?.mandante || {};
  const visitante = jogo.equipes?.visitante || {};

  const temPlacar =
    jogo.placar_oficial_mandante != null &&
    jogo.placar_oficial_visitante != null;

  return {
    id: jogo.id,

    date: jogo.data_realizacao
      ? jogo.data_realizacao.split('T')[0]
      : '',

    time: jogo.hora_realizacao || '',

    status:
      jogo.transmissao?.broadcast?.id === 'ENCERRADA'
        ? 'finished'
        : jogo.jogo_ja_comecou
          ? 'live'
          : 'scheduled',

    homeTeam: {
      name: mandante.nome_popular || '',
      badge: mandante.escudo || ''
    },

    awayTeam: {
      name: visitante.nome_popular || '',
      badge: visitante.escudo || ''
    },

    score: temPlacar
      ? {
          home: Number(jogo.placar_oficial_mandante),
          away: Number(jogo.placar_oficial_visitante)
        }
      : null,

    venue: jogo.sede?.nome_popular || '',
    fase: 'PLAYOFF DE ACESSO'
  };
});

// Junta os jogos normais com os playoffs

// PLAYOFFS SÉRIE B — COMPLEMENTO OFICIAL CBF
const jogosPlayoffOficiais = [
  {
    id: 'cbf-382',
    etapa: 'IDA',
    date: '2026-11-22',
    time: '16:00',
    status: 'finished',
    homeTeam: { name: 'Criciúma', badge: '' },
    awayTeam: { name: 'Fortaleza', badge: '' },
    score: { home: 1, away: 0 },
    fase: 'PLAYOFF DE ACESSO'
  },
  {
    id: 'cbf-381',
    etapa: 'IDA',
    date: '2026-11-22',
    time: '18:30',
    status: 'finished',
    homeTeam: { name: 'Atlético-GO', badge: '' },
    awayTeam: { name: 'Vila Nova', badge: '' },
    score: { home: 1, away: 1 },
    fase: 'PLAYOFF DE ACESSO'
  },
  {
    id: 'cbf-383',
    etapa: 'VOLTA',
    date: '2026-11-27',
    time: '20:00',
    status: 'scheduled',
    homeTeam: { name: 'Vila Nova', badge: '' },
    awayTeam: { name: 'Atlético-GO', badge: '' },
    score: null,
    fase: 'PLAYOFF DE ACESSO'
  },
  {
    id: 'cbf-384',
    etapa: 'VOLTA',
    date: '2026-11-28',
    time: '20:00',
    status: 'scheduled',
    homeTeam: { name: 'Fortaleza', badge: '' },
    awayTeam: { name: 'Criciúma', badge: '' },
    score: null,
    fase: 'PLAYOFF DE ACESSO'
  }
];

const chaveEquipePlayoff = nome => {
  const n = (nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (n.includes('criciuma')) return 'criciuma';
  if (n.includes('fortaleza')) return 'fortaleza';
  if (n.includes('atletico')) return 'atletico-go';
  if (n.includes('vila nova')) return 'vila-nova';

  return n.trim();
};

// REUTILIZAR ESCUDOS DA CLASSIFICAÇÃO DA SÉRIE B
const escudosSerieB = new Map();

for (const tabela of (dadosTabela.tables || [])) {
  for (const item of (tabela.entries || [])) {
    const nome = item.team?.name;
    const escudo = item.team?.badge;

    if (nome && escudo) {
      escudosSerieB.set(
        chaveEquipePlayoff(nome),
        escudo
      );
    }
  }
}

// Preencher os escudos dos quatro jogos
for (const jogo of jogosPlayoffOficiais) {
  jogo.homeTeam.badge =
    escudosSerieB.get(chaveEquipePlayoff(jogo.homeTeam.name)) || '';

  jogo.awayTeam.badge =
    escudosSerieB.get(chaveEquipePlayoff(jogo.awayTeam.name)) || '';
}

const jogosPlayoffCompletos = [...jogosPlayoffFormatados];

for (const oficial of jogosPlayoffOficiais) {
  const existente = jogosPlayoffCompletos.find(jogo =>
    jogo.date === oficial.date &&
    chaveEquipePlayoff(jogo.homeTeam?.name) ===
      chaveEquipePlayoff(oficial.homeTeam.name) &&
    chaveEquipePlayoff(jogo.awayTeam?.name) ===
      chaveEquipePlayoff(oficial.awayTeam.name)
  );

  if (!existente) {
    jogosPlayoffCompletos.push(oficial);
  } else {
    existente.etapa = oficial.etapa;

    if (oficial.score) {
      existente.score = oficial.score;
      existente.status = 'finished';
    }
  }
}

jogosPlayoffCompletos.sort((a, b) =>
  `${a.date} ${a.time}`.localeCompare(
    `${b.date} ${b.time}`
  )
);

console.log('[PLAYOFFS COMPLETOS]', jogosPlayoffCompletos);

jogos = [...jogos, ...jogosPlayoffCompletos];

dadosOriginais = {
  classificacao: dadosTabela,
  jogos: [...listaGE, ...jogosPlayoffGE]
};


// Junta os jogos da fase regular com os playoffs
jogos = [...jogos, ...jogosPlayoffFormatados];

dadosOriginais = {
  classificacao: dadosTabela,
  jogos: [...listaGE, ...jogosPlayoffGE]
};

    } // fecha o else da rodada da Série B
  } else if (chave === 'brasileirao-d') {
      const serie = chave.slice(-1);
      const retorno = await consultarAPI(
  serie === 'b'
    ? `/api/brasileirao?serie=${serie}&rodada=${encodeURIComponent(rodada)}`
    : `/api/brasileirao?serie=${serie}`
);
      const dados = retorno.dados || {};

      fonte = 'Campeonato Brasileiro API';
      nome = `Brasileirão Série ${serie.toUpperCase()}`;
      classificacao = dados.tables || [];
      jogos = dados.matches || [];
      grupos = dados.grupos || {};
      dadosOriginais = dados;
    }

    else if (chave === 'champions' || chave === 'europa') {
      const caminhoEuropa = rodada
  ? `/api/ge-europa?competicao=${chave}&rodada=${encodeURIComponent(rodada)}`
  : `/api/ge-europa?competicao=${chave}`;

const retorno = await consultarAPI(caminhoEuropa);

      const dados = retorno.competicoes?.[chave];

      if (!dados) {
        throw new Error(`Dados de ${chave} não encontrados.`);
      }

      fonte = 'GE Globo';
      nome = chave === 'champions'
        ? 'Champions League'
        : 'Europa League';

      classificacao = dados.classificacao || [];
      jogos = dados.jogos || [];
      rodadaFinal = Number(
  dados.rodada?.selecionada ||
  dados.rodada?.atual ||
  rodada
) || null;
      dadosOriginais = dados;
    }
   else if ([
  'premier-league',
  'la-liga',
  'serie-a-italia',
  'bundesliga',
  'ligue-1'
].includes(chave)) {

  const ligasGE = {
    'premier-league': {
      nome: 'Premier League',
      url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-ingles/'
    },
    'la-liga': {
      nome: 'La Liga',
      url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-espanhol/'
    },
    'serie-a-italia': {
      nome: 'Campeonato Italiano',
      url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-italiano/'
    },
    'bundesliga': {
      nome: 'Bundesliga',
      url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-alemao/'
    },
    'ligue-1': {
      nome: 'Campeonato Francês',
      url: 'https://ge.globo.com/futebol/futebol-internacional/futebol-frances/'
        },
    'cearense': {
      nome: 'Campeonato Cearense',
      url: 'https://ge.globo.com/ce/futebol/campeonato-cearense/'
    },
    'paulista': {
      nome: 'Campeonato Paulista',
      url: 'https://ge.globo.com/sp/futebol/campeonato-paulista/'
    },
    'carioca': {
      nome: 'Campeonato Carioca',
      url: 'https://ge.globo.com/rj/futebol/campeonato-carioca/'
    },
    'mineiro': {
      nome: 'Campeonato Mineiro',
      url: 'https://ge.globo.com/mg/futebol/campeonato-mineiro/'
    },
    'gaucho': {
      nome: 'Campeonato Gaúcho',
      url: 'https://ge.globo.com/rs/futebol/campeonato-gaucho/'
    },
    'pernambucano': {
      nome: 'Campeonato Pernambucano',
      url: 'https://ge.globo.com/pe/futebol/campeonato-pernambucano/'
    },
    'baiano': {
      nome: 'Campeonato Baiano',
      url: 'https://ge.globo.com/ba/futebol/campeonato-baiano/'
    }
  };

  const config = ligasGE[chave];

  const respostaGE = await fetch(config.url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'text/html,application/xhtml+xml'
    }
  });

  if (!respostaGE.ok) {
    throw new Error(`GE respondeu HTTP ${respostaGE.status}.`);
  }

  const html = await respostaGE.text();

  const scriptReact = [
    ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
  ].find(item => /\bid=["']scriptReact["']/.test(item[1]));
console.log('[DEBUG SCRIPTS GE]',
  [...html.matchAll(/<script\b([^>]*)>/gi)]
    .map(item => item[1])
);
  if (!scriptReact) {
    throw new Error(`Dados do GE não encontrados: ${config.nome}.`);
  }

  const script = scriptReact[2];
      console.log('DEBUG LIGAS INTERNACIONAIS:', {
  variaveis: [
    ...script.matchAll(/\bconst\s+([A-Za-z_$][\w$]*)\s*=/g)
  ].map(item => item[1]),

  resourceId:
    script.match(/tUUID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1] || null
});

  const marcador = /\bconst\s+classificacao\s*=\s*/;
  const encontro = marcador.exec(script);

  if (!encontro) {
    throw new Error(`Classificação não encontrada: ${config.nome}.`);
  }

  const inicio = encontro.index + encontro[0].length;
  const abertura = script[inicio];
  const fechamento = abertura === '[' ? ']' : '}';

  let nivel = 0;
  let dentroString = false;
  let escape = false;
  let json = '';

  for (let i = inicio; i < script.length; i++) {
    const c = script[i];

    if (dentroString) {
      if (escape) escape = false;
      else if (c === '\\') escape = true;
      else if (c === '"') dentroString = false;
      continue;
    }

    if (c === '"') {
      dentroString = true;
      continue;
    }

    if (c === abertura || c === '{' || c === '[') nivel++;

    if (
      c === fechamento ||
      (abertura === '[' && c === '}') ||
      (abertura === '{' && c === ']')
    ) nivel--;

    if (nivel === 0) {
      json = script.slice(inicio, i + 1);
      break;
    }
  }

  if (!json) {
    throw new Error(`Não foi possível interpretar a tabela de ${config.nome}.`);
  }

  const tabelaGE = JSON.parse(json);


  const resourceId =
    script.match(/tUUID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1] ||
    html.match(/RESOURCE_ID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1];

  const slug = tabelaGE.fase?.slug;

  if (!slug) {
    throw new Error(`Fase não encontrada: ${config.nome}.`);
  }

  const ultimaRodada = Number(tabelaGE.rodada?.ultima || 0);
const rodadaAtual = Number(tabelaGE.rodada?.atual || 1);

let numeroRodada = rodada
  ? Number(rodada)
  : rodadaAtual;

if (
  !Number.isInteger(numeroRodada) ||
  numeroRodada < 1 ||
  (ultimaRodada > 0 && numeroRodada > ultimaRodada)
) {
  throw new Error(`Rodada inválida: ${config.nome}.`);
}
  const jogosLista = Array.isArray(tabelaGE.lista_jogos)
  ? tabelaGE.lista_jogos
  : [];

const jogosDaSecao = (tabelaGE.secao || []).flatMap(secao => {
  const chaves = Array.isArray(secao.chave)
    ? secao.chave
    : secao.chave
      ? [secao.chave]
      : [];

  return chaves.flatMap(chave =>
    Array.isArray(chave.jogos) ? chave.jogos : []
  );
});

let jogosGE = jogosLista.length
  ? jogosLista
  : jogosDaSecao;

  if (rodada) {
    if (!resourceId) {
      throw new Error(`Identificador GE não encontrado: ${config.nome}.`);
    }

    const urlJogos =
      `https://api.globoesporte.globo.com/tabela/${resourceId}/fase/${encodeURIComponent(slug)}/rodada/${String(numeroRodada).padStart(2, '0')}/jogos/`;

    const respostaJogos = await fetch(urlJogos, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json'
      }
    });

    if (!respostaJogos.ok) {
      throw new Error(`GE respondeu HTTP ${respostaJogos.status} nos jogos.`);
    }

    const retornoJogos = await respostaJogos.json();

    jogosGE = Array.isArray(retornoJogos)
      ? retornoJogos
      : retornoJogos.jogos || [];
  }

  fonte = 'GE Globo';
  nome = config.nome;

 
const normalizarClassificacao = item => ({
  position: item.ordem ?? item.posicao ?? item.position ?? null,
  team: {
    name: item.nome_popular || item.nome || item.time?.nome || '',
    badge: item.escudo || item.time?.escudo || ''
  },
  points: item.pontos ?? item.points ?? 0,
  matches: item.jogos ?? item.partidas ?? item.matches ?? 0,
  wins: item.vitorias ?? item.wins ?? 0,
  draws: item.empates ?? item.draws ?? 0,
  losses: item.derrotas ?? item.losses ?? 0,
  goalsFor: item.gols_pro ?? item.gols_marcados ?? item.goalsFor ?? 0,
  goalsAgainst: item.gols_contra ?? item.goals_sofridos ?? item.goalsAgainst ?? 0,
  goalDifference: item.saldo_gols ?? item.saldo ?? item.goalDifference ?? 0,
  efficiency: item.aproveitamento ?? item.efficiency ?? 0
});

const dadosClassificacao = tabelaGE.classificacao || [];

if (Array.isArray(dadosClassificacao)) {
  const gruposDetectados = new Map();

  dadosClassificacao.forEach(item => {
    const nomeGrupo =
      item.grupo?.nome ||
      item.nome_grupo ||
      item.grupo_nome ||
      item.grupo ||
      'CLASSIFICAÇÃO';

    if (!gruposDetectados.has(nomeGrupo)) {
      gruposDetectados.set(nomeGrupo, []);
    }

    gruposDetectados.get(nomeGrupo).push(normalizarClassificacao(item));
  });

  classificacao = Array.from(gruposDetectados.entries()).map(
    ([nomeGrupo, entries]) => ({
      name: nomeGrupo === 'CLASSIFICAÇÃO'
        ? 'CLASSIFICAÇÃO'
        : `GRUPO ${nomeGrupo}`,
      entries
    })
  );

} else if (
  dadosClassificacao &&
  typeof dadosClassificacao === 'object'
) {
  classificacao = Object.entries(dadosClassificacao)
    .map(([nomeGrupo, dadosGrupo]) => {
      const lista = Array.isArray(dadosGrupo)
        ? dadosGrupo
        : dadosGrupo?.classificacao ||
          dadosGrupo?.times ||
          dadosGrupo?.equipes ||
          dadosGrupo?.tabela ||
          [];

      return {
        name: nomeGrupo.toUpperCase(),
        entries: lista.map(normalizarClassificacao)
      };
    })
    .filter(grupo => grupo.entries.length > 0);

} else {
  classificacao = [];
}

  jogos = jogosGE.map(jogo => {
    const mandante = jogo.equipes?.mandante || {};
    const visitante = jogo.equipes?.visitante || {};

    const temPlacar =
      jogo.placar_oficial_mandante != null &&
      jogo.placar_oficial_visitante != null;

    return {
      id: jogo.id,
      data: jogo.data_realizacao || '',
      hora: jogo.hora_realizacao || '',
      estadio: jogo.sede?.nome_popular || '',
     status: (() => {
  const inicio = new Date(jogo.data_realizacao).getTime();
  const passouTempoDeJogo =
    Number.isFinite(inicio) &&
    Date.now() > inicio + (4 * 60 * 60 * 1000);

  if (jogo.transmissao?.broadcast?.id === 'ENCERRADA') {
    return 'ENCERRADA';
  }

  if (passouTempoDeJogo && temPlacar) {
    return 'ENCERRADA';
  }

  return jogo.jogo_ja_comecou
    ? 'EM_ANDAMENTO'
    : 'AGENDADA';
})(),
      mandante: {
        id: mandante.id || '',
        nome: mandante.nome_popular || '',
        sigla: mandante.sigla || '',
        escudo: mandante.escudo || ''
      },
      visitante: {
        id: visitante.id || '',
        nome: visitante.nome_popular || '',
        sigla: visitante.sigla || '',
        escudo: visitante.escudo || ''
      },
      placar: temPlacar
        ? {
            mandante: Number(jogo.placar_oficial_mandante),
            visitante: Number(jogo.placar_oficial_visitante)
          }
        : null
    };
  });

  rodadaFinal = numeroRodada;

  dadosOriginais = {
    ...tabelaGE,
    resource_id: resourceId || null,
    fase_selecionada: slug,
    rodada_selecionada: numeroRodada,
    rodadas_disponiveis: Array.from(
      { length: ultimaRodada },
      (_, i) => i + 1
    ),
    lista_jogos: jogosGE
  };
      
} // FECHA O BLOCO DAS CINCO LIGAS
      
      else if (chave === 'liga-das-nacoes') {
                const urlGE =
        'https://ge.globo.com/futebol/futebol-internacional/liga-das-nacoes/';

      const respostaGE = await fetch(urlGE, {
        headers: {
          'User-Agent': 'Mozilla/5.0',
          'Accept': 'text/html,application/xhtml+xml'
        }
      });

      if (!respostaGE.ok) {
        throw new Error(`GE respondeu com HTTP ${respostaGE.status}.`);
      }

      const html = await respostaGE.text();

      const scriptReact = [
        ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
      ].find(item => /\bid=["']scriptReact["']/.test(item[1]));

      if (!scriptReact) {
        throw new Error('Dados da Liga das Nações não encontrados no GE.');
      }

      const script = scriptReact[2];
          
          
      function extrairJSONGE(variavel) {
        const marcador = new RegExp(`\\bconst\\s+${variavel}\\s*=\\s*`);
        const encontro = marcador.exec(script);

        if (!encontro) {
          throw new Error(`Dados ${variavel} não encontrados no GE.`);
        }

        const inicio = encontro.index + encontro[0].length;
        const abertura = script[inicio];
        const fechamento = abertura === '[' ? ']' : '}';

        let nivel = 0;
        let dentroString = false;
        let escape = false;

        for (let i = inicio; i < script.length; i++) {
          const c = script[i];

          if (dentroString) {
            if (escape) escape = false;
            else if (c === '\\') escape = true;
            else if (c === '"') dentroString = false;
            continue;
          }

          if (c === '"') {
            dentroString = true;
            continue;
          }

          if (c === abertura || c === '{' || c === '[') nivel++;

          if (
            c === fechamento ||
            (abertura === '[' && c === '}') ||
            (abertura === '{' && c === ']')
          ) nivel--;

          if (nivel === 0) {
            return JSON.parse(script.slice(inicio, i + 1));
          }
        }

        throw new Error(`JSON incompleto em ${variavel}.`);
      }

      const dadosPagina = extrairJSONGE('classificacao');

const resourceId =
  script.match(/tUUID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1] ||
  html.match(/RESOURCE_ID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1];

if (!resourceId) {
  throw new Error('Identificador da tabela da Liga das Nações não encontrado no GE.');
}

const ligaNacoes = String(req.query.liga || 'A')
  .trim()
  .toUpperCase();

if (!['A', 'B', 'C', 'D'].includes(ligaNacoes)) {
  throw new Error('Liga inválida. Informe A, B, C ou D.');
}

const fasesNavegacao = dadosPagina.fases_navegacao || [];

const faseSelecionada = fasesNavegacao.find(item => {
  const slug = typeof item === 'string'
    ? item
    : item?.slug || '';

  return slug.toLowerCase().includes(
    `liga-${ligaNacoes.toLowerCase()}-liga-das-nacoes`
  );
});

const slugSolicitado = typeof faseSelecionada === 'string'
  ? faseSelecionada
  : faseSelecionada?.slug || '';

if (!slugSolicitado) {
  const diagnosticoFases = [
    ...script.matchAll(/.{0,100}(?:slug|fase|classificacao|rodada).{0,180}/gi)
  ].slice(0, 30).map(item => item[0]);

  throw new Error(JSON.stringify({
    mensagem: `Fase de ${config.nome} não identificada`,
    resourceId,
    diagnosticoFases
  }));
}

const urlAPI =
  `https://api.globoesporte.globo.com/tabela/${resourceId}/fase/${encodeURIComponent(slugSolicitado)}/classificacao/`;

const respostaAPI = await fetch(urlAPI, {
  headers: {
    'User-Agent': 'Mozilla/5.0',
    'Accept': 'application/json'
  }
});

if (!respostaAPI.ok) {
  throw new Error(`GE respondeu HTTP ${respostaAPI.status} na Liga ${ligaNacoes}.`);
}

const dados = await respostaAPI.json();
                                const gruposGE = dados.grupos || [];

                     
     grupos = gruposGE.map(grupo => {
  const nomeGrupo = String(
    grupo.nome_grupo || grupo.nome || ''
  ).trim();

  const identificacao =
    nomeGrupo.match(/\b([A-D])\s*[- ]?\s*(\d+)\b/i) ||
    nomeGrupo.match(/\bLiga\s*([A-D])\b.*?\bGrupo\s*(\d+)\b/i);

  return {
    nome: nomeGrupo,
    liga: identificacao
      ? identificacao[1].toUpperCase()
      : '',
    numero_grupo: identificacao
      ? Number(identificacao[2])
      : null,
    classificacao: grupo.classificacao || [],
    jogos: grupo.lista_jogos || [],
    rodada: grupo.rodada || {}
  };
});
if (rodada) {
  const numeroRodada = String(rodada).padStart(2, '0');

  const urlJogosRodada =
    `https://api.globoesporte.globo.com/tabela/${resourceId}/fase/${encodeURIComponent(slugSolicitado)}/rodada/${numeroRodada}/jogos/`;

  const respostaJogosRodada = await fetch(urlJogosRodada, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json'
    }
  });

  if (!respostaJogosRodada.ok) {
    throw new Error(
      `GE respondeu HTTP ${respostaJogosRodada.status} na rodada ${numeroRodada}.`
    );
  }

  const dadosJogosRodada = await respostaJogosRodada.json();

  const jogosRodada = Array.isArray(dadosJogosRodada)
    ? dadosJogosRodada
    : dadosJogosRodada.jogos || [];

  grupos.forEach(grupo => {
    const idsEquipes = new Set(
      grupo.classificacao.map(equipe =>
      String(equipe.equipe_id || equipe.equipe?.id || equipe.id || '')
      )
    );

    grupo.jogos = jogosRodada.filter(jogo => {
      const mandante = String(jogo.equipes?.mandante?.id || '');
      const visitante = String(jogo.equipes?.visitante?.id || '');

      return idsEquipes.has(mandante) &&
             idsEquipes.has(visitante);
    });
  });
}
      classificacao = grupos.flatMap(grupo =>
        grupo.classificacao.map(equipe => ({
          ...equipe,
          grupo: grupo.nome
        }))
      );

      jogos = grupos.flatMap(grupo =>
        grupo.jogos.map(jogo => ({
          id: jogo.id,
          data: jogo.data_realizacao || '',
          hora: jogo.hora_realizacao || '',
          estadio: jogo.sede?.nome_popular || '',
          status: jogo.placar_oficial_mandante != null &&
                  jogo.placar_oficial_visitante != null
            ? 'ENCERRADA'
            : jogo.jogo_ja_comecou
              ? 'EM_ANDAMENTO'
              : 'AGENDADA',
          mandante: jogo.equipes?.mandante || {},
          visitante: jogo.equipes?.visitante || {},
          placar: jogo.placar_oficial_mandante != null &&
                  jogo.placar_oficial_visitante != null
            ? {
                mandante: Number(jogo.placar_oficial_mandante),
                visitante: Number(jogo.placar_oficial_visitante)
              }
            : null
        }))
      );

      fonte = 'GE Globo';
      nome = 'Liga das Nações';

      rodadaFinal = Math.max(
        0,
        ...gruposGE.map(grupo =>
          Number(grupo.rodada?.atual || 0)
        )
      );

      dadosOriginais = dados;
    }
           

else if (paginasConmebol[chave] || paginasEstaduais[chave]) {
  // LIBERTADORES, SUL-AMERICANA, COPA DO MUNDO, COPINHA E ESTADUAIS (POR FASE)
  const config = paginasConmebol[chave] || paginasEstaduais[chave];

  // Busca a página principal do GE para identificar a competição e suas fases
  const respostaPagina = await fetch(config.url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'text/html,application/xhtml+xml'
    }
  });

  if (!respostaPagina.ok) {
    throw new Error(`GE respondeu com HTTP ${respostaPagina.status}.`);
  }

  const html = await respostaPagina.text();

   const scriptsGE = [
    ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
  ];

  const scriptReact = scriptsGE.find(item =>
    /\bid=["']scriptReact["']/.test(item[1])
  );

  const script = scriptReact
    ? scriptReact[2]
    : scriptsGE.map(item => item[2]).join('\n');

  if (!script.trim()) {
    throw new Error(`Nenhum script encontrado na página de ${config.nome}.`);
  }
console.log(
  'VARIÁVEIS DISPONÍVEIS NO GE:',
  [...script.matchAll(/\bconst\s+([A-Za-z_$][\w$]*)\s*=/g)]
    .map(item => item[1])
);
  
  function extrairJSONConmebol(variavel) {
   const marcador = new RegExp(`\\b(?:const|let|var)\\s+${variavel}\\s*=\\s*`);
    const encontro = marcador.exec(script);

    if (!encontro) return null;

    const inicio = encontro.index + encontro[0].length;
    const abertura = script[inicio];

    if (abertura !== '{' && abertura !== '[') return null;

    let nivel = 0;
    let dentroString = false;
    let escape = false;

    for (let i = inicio; i < script.length; i++) {
      const c = script[i];

      if (dentroString) {
        if (escape) escape = false;
        else if (c === '\\') escape = true;
        else if (c === '"') dentroString = false;
        continue;
      }

      if (c === '"') {
        dentroString = true;
        continue;
      }

      if (c === '{' || c === '[') nivel++;
      if (c === '}' || c === ']') nivel--;

      if (nivel === 0) {
        return JSON.parse(script.slice(inicio, i + 1));
      }
    }

    throw new Error(`JSON incompleto em ${variavel} no GE.`);
  }

  const dadosPagina = extrairJSONConmebol('classificacao') || {};
  const fasePagina = extrairJSONConmebol('fase') || {};

  const resourceId =
    script.match(/tUUID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1] ||
    html.match(/RESOURCE_ID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1];

  if (!resourceId) {
    throw new Error(`Identificador da tabela de ${config.nome} não encontrado.`);
  }

const fasesNavegacao = dadosPagina.fases_navegacao || [];

const faseAtiva = fasesNavegacao.find(item =>
  item && (
    item.ativa === true ||
    item.selecionada === true ||
    item.atual === true
  )
);

const slugAtual =
  fasePagina.slug ||
  dadosPagina.fase?.slug ||
  dadosPagina.fase_atual?.slug ||
  faseAtiva?.slug ||
  fasesNavegacao.find(item => item?.slug)?.slug ||
  '';

const slugSolicitado = fase && fase !== 'final'
  ? fase
  : slugAtual;

  if (!slugSolicitado) {
    throw new Error(JSON.stringify({
  mensagem: `Fase de ${config.nome} não identificada`,
  resourceId,
  fasePagina,
  dadosPagina: Object.keys(dadosPagina || {}),
  fasesEncontradas: fasesNavegacao
}));
  }

  const urlAPI =
    `https://api.globoesporte.globo.com/tabela/${resourceId}/fase/${encodeURIComponent(slugSolicitado)}/classificacao/`;

  const respostaGE = await fetch(urlAPI, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json'
    }
  });

  if (!respostaGE.ok) {
    throw new Error(`API GE respondeu HTTP ${respostaGE.status} na fase ${slugSolicitado}.`);
  }

  const dados = await respostaGE.json();

  const gruposGE = Array.isArray(dados.grupos)
    ? dados.grupos
    : Object.values(dados.grupos || {});

  grupos = gruposGE.map(grupo => ({
    nome: grupo.nome_grupo || '',
    classificacao: grupo.classificacao || [],
    jogos: grupo.lista_jogos || [],
    rodada: grupo.rodada || {}
  }));

  // Fases com tabela única (ex.: primeira fase do Paulista)
  if (!grupos.length && Array.isArray(dados.classificacao) && dados.classificacao.length) {
    grupos = [{
      nome: 'CLASSIFICAÇÃO',
      classificacao: dados.classificacao,
      jogos: dados.lista_jogos || [],
      rodada: dados.rodada || {}
    }];
  }

  classificacao = grupos.flatMap(grupo =>
    grupo.classificacao.map(equipe => ({
      ...equipe,
      grupo: grupo.nome
    }))
  );


const jogosEncontrados = [];

gruposGE.forEach(grupo => {
  (grupo.lista_jogos || []).forEach(jogo => {
    jogosEncontrados.push(jogo);
  });
});

(dados.secao || []).forEach(secao => {
  const chaves = Array.isArray(secao.chave)
    ? secao.chave
    : secao.chave ? [secao.chave] : [];

  chaves.forEach(chaveGE => {
    (chaveGE.jogos || []).forEach(jogo => {
      jogosEncontrados.push(jogo);
    });
  });
});

(dados.lista_jogos || []).forEach(jogo => {
  jogosEncontrados.push(jogo);
});

const infoRodada =
  (dados.rodada && dados.rodada.ultima ? dados.rodada : null) ||
  gruposGE.map(grupo => grupo.rodada).find(r => r && r.ultima) ||
  null;

const totalRodadas = Math.max(
  Number(infoRodada?.ultima || infoRodada?.atual || 0),
  ...gruposGE.map(grupo =>
    Number(grupo.rodada?.ultima || grupo.rodada?.atual || 0)
  )
);

let jogosComRodada = jogosEncontrados.map(jogo => ({
  ...jogo,
  rodada_numero: Number(
    jogo.rodada_numero ||
    jogo.rodada?.numero ||
    jogo.rodada?.ordem ||
    jogo.numero_rodada ||
    0
  )
}));

const rodadasConsultar = rodada
  ? [Number(rodada)]
  : Array.from(
      { length: totalRodadas },
      (_, indice) => indice + 1
    );

if (resourceId && rodadasConsultar.length) {
  const consultasRodadas = await Promise.all(
    rodadasConsultar.map(async numero => {
      const urlRodada =
        `https://api.globoesporte.globo.com/tabela/${resourceId}/fase/${encodeURIComponent(slugSolicitado)}/rodada/${String(numero).padStart(2, '0')}/jogos/`;

      try {
        const resposta = await fetch(urlRodada, {
          headers: {
            'User-Agent': 'Mozilla/5.0',
            'Accept': 'application/json'
          }
        });

        if (!resposta.ok) {
          console.error(
            `[GE ${config.nome}] Erro HTTP na rodada ${numero}:`,
            resposta.status
          );
          return [];
        }

        const retorno = await resposta.json();

        const lista = Array.isArray(retorno)
          ? retorno
          : retorno.jogos || [];

        return lista.map(jogo => ({
          ...jogo,
          rodada_numero: numero
        }));
      } catch (erro) {
        console.error(
          `[GE ${config.nome}] Erro na rodada ${numero}:`,
          erro.message
        );
        return [];
      }
    })
  );

  jogosComRodada = [
    ...jogosComRodada,
    ...consultasRodadas.flat()
  ];
}

const mapaJogos = new Map();

jogosComRodada.forEach((jogo, indice) => {
  const id = String(
    jogo.id ||
    `${jogo.data_realizacao || ''}-${jogo.equipes?.mandante?.id || ''}-${jogo.equipes?.visitante?.id || ''}-${indice}`
  );

  const existente = mapaJogos.get(id);

  if (!existente || jogo.rodada_numero) {
    mapaJogos.set(id, jogo);
  }
});

let listaJogosFinal = Array.from(mapaJogos.values());

grupos = gruposGE.map(grupo => {
  const equipesGrupo = new Set(
    (grupo.classificacao || []).map(equipe =>
      String(
        equipe.equipe_id ||
        equipe.equipe?.id ||
        equipe.time?.id ||
        equipe.id ||
        ''
      )
    ).filter(Boolean)
  );

  const jogosGrupo = listaJogosFinal
    .filter(jogo => {
      const mandante = String(jogo.equipes?.mandante?.id || '');
      const visitante = String(jogo.equipes?.visitante?.id || '');

      return equipesGrupo.has(mandante) &&
             equipesGrupo.has(visitante);
    })
    .map(jogo => ({
      ...jogo,
      nome_grupo: grupo.nome_grupo || grupo.nome || '',
      grupo: grupo.nome_grupo || grupo.nome || ''
    }))
    .sort((a, b) => {
      const rodadaA = Number(a.rodada_numero || 0);
      const rodadaB = Number(b.rodada_numero || 0);

      if (rodadaA !== rodadaB) return rodadaA - rodadaB;

      return String(a.data_realizacao || '').localeCompare(
        String(b.data_realizacao || '')
      );
    });

  return {
    nome: grupo.nome_grupo || grupo.nome || '',
    classificacao: grupo.classificacao || [],
    jogos: jogosGrupo,
    rodada: grupo.rodada || {}
  };
});

listaJogosFinal = grupos.flatMap(grupo => grupo.jogos);

const infoRodadaFinal = infoRodada || {};

console.log(`[GE ${config.nome}] JOGOS DISTRIBUÍDOS POR GRUPO:`, {
  grupos: grupos.length,
  rodadas: rodadasConsultar,
  totalJogos: listaJogosFinal.length,
  jogosPorGrupo: grupos.map(grupo => ({
    grupo: grupo.nome,
    jogos: grupo.jogos.length
  }))
});


  jogos = listaJogosFinal.map(jogo => {
    const mandante = jogo.equipes?.mandante || {};
    const visitante = jogo.equipes?.visitante || {};

    const temPlacar =
      jogo.placar_oficial_mandante != null &&
      jogo.placar_oficial_visitante != null;

    const temPenaltis =
      jogo.placar_penaltis_mandante != null &&
      jogo.placar_penaltis_visitante != null;

    return {
      id: jogo.id,
      data: jogo.data_realizacao || '',
      hora: jogo.hora_realizacao || '',
      estadio: jogo.sede?.nome_popular || '',

      status: jogo.transmissao?.broadcast?.id === 'ENCERRADA' ||
        (temPlacar && Date.now() > Date.parse(jogo.data_realizacao || '') + 14400000)
        ? 'ENCERRADA'
        : jogo.jogo_ja_comecou
          ? 'EM_ANDAMENTO'
          : 'AGENDADA',

      mandante: {
        id: mandante.id || '',
        nome: mandante.nome_popular || '',
        sigla: mandante.sigla || '',
        escudo: mandante.escudo || ''
      },

      visitante: {
        id: visitante.id || '',
        nome: visitante.nome_popular || '',
        sigla: visitante.sigla || '',
        escudo: visitante.escudo || ''
      },

      placar: temPlacar ? {
        mandante: Number(jogo.placar_oficial_mandante),
        visitante: Number(jogo.placar_oficial_visitante)
      } : null,

      penaltis: temPenaltis ? {
        mandante: Number(jogo.placar_penaltis_mandante),
        visitante: Number(jogo.placar_penaltis_visitante)
      } : null,

      grupo: jogo.grupo || jogo.nome_grupo || ''
    };
  });

  fonte = 'GE Globo';
  nome = config.nome;

  rodadaFinal = rodada
    ? Number(rodada)
    : Number(infoRodada?.atual || 0);
dadosOriginais = {
  ...dados,
  rodada_info: infoRodada,
  fase_selecionada: slugSolicitado,
  fase_atual: slugAtual,
  fases_navegacao: fasesNavegacao,
  resource_id: resourceId,
  url_api: urlAPI,

  rodadas_disponiveis: Array.from(
    {
      length: Number(
        infoRodada?.ultima || infoRodada?.atual || 0
      )
    },
    (_, indice) => indice + 1
  )
};
}

        



else if (chave === 'copa-do-brasil') {
  const urlBase = 'https://ge.globo.com/futebol/copa-do-brasil/';

  if (
    !Number.isInteger(faseCopa) ||
    faseCopa < 0 ||
    faseCopa > 8
  ) {
    throw new Error('Fase inválida. Informe um número inteiro de 0 a 8.');
  }

  const nomesFases = [
    'Primeira fase',
    'Segunda fase',
    'Terceira fase',
    'Quarta fase',
    'Quinta fase',
    'Oitavas de final',
    'Quartas de final',
    'Semifinal',
    'Final'
  ];

  // Slugs das fases da Copa do Brasil no GE
  const slugsFases = [
    'primeira-fase-copa-do-brasil-2026',
    'segunda-fase-copa-do-brasil-2026',
    'terceira-fase-copa-do-brasil-2026',
    'quarta-fase-copa-do-brasil-2026',
    'quinta-fase-copa-do-brasil-2026',
    'oitavas-de-final-copa-do-brasil-2026',
    'quartas-de-final-copa-do-brasil-2026',
    'semifinal-copa-do-brasil-2026',
    'final-copa-do-brasil-2026'
  ];

  // Extrai os dados diretamente do scriptReact do GE
  function extrairClassificacao(html) {
    const scriptReact = [
      ...html.matchAll(
        /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
      )
    ].find(item => /\bid=["']scriptReact["']/i.test(item[1]));

    if (!scriptReact) {
      throw new Error(
        'GE: scriptReact não encontrado na página da Copa do Brasil.'
      );
    }

    const script = scriptReact[2];

    const marcador = /\b(?:const|let|var)\s+classificacao\s*=\s*/.exec(script);

    if (!marcador) {
      throw new Error(
        'GE: variável classificacao não encontrada dentro do scriptReact.'
      );
    }

    const inicio = marcador.index + marcador[0].length;
    const abertura = script[inicio];

    if (abertura !== '{' && abertura !== '[') {
      throw new Error('GE: formato inválido nos dados da classificação.');
    }

    let nivel = 0;
    let dentroString = false;
    let escape = false;

    for (let i = inicio; i < script.length; i++) {
      const c = script[i];

      if (dentroString) {
        if (escape) {
          escape = false;
        } else if (c === '\\') {
          escape = true;
        } else if (c === '"') {
          dentroString = false;
        }
        continue;
      }

      if (c === '"') {
        dentroString = true;
        continue;
      }

      if (c === '{' || c === '[') {
        nivel++;
      } else if (c === '}' || c === ']') {
        nivel--;

        if (nivel === 0) {
          return JSON.parse(script.slice(inicio, i + 1));
        }
      }
    }

    throw new Error('GE: dados incompletos na classificação da Copa.');
  }

  // Busca a página principal
  const respostaGE = await fetch(urlBase, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'text/html,application/xhtml+xml'
    }
  });

  if (!respostaGE.ok) {
    throw new Error(`GE retornou HTTP ${respostaGE.status}.`);
  }

  const htmlGE = await respostaGE.text();
  const dadosGE = extrairClassificacao(htmlGE);

  const edicao = dadosGE.edicao || {};

  const temporada = String(
    edicao.nome?.match(/\d{4}/)?.[0] || '2026'
  );

const resourceIdCopa =
  htmlGE.match(/tUUID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1] ||
  htmlGE.match(/RESOURCE_ID\s*:\s*["']([0-9a-f-]{36})["']/i)?.[1] ||
  null;

console.log('[COPA - RESOURCE ID]', {
  resourceIdCopa,
  temporada,
  fases: dadosGE.fases_navegacao
});
  

// LOCALIZA A FASE PELA NAVEGAÇÃO ORIGINAL DO GE
const navegacao = dadosGE.fases_navegacao || [];
  console.log(
  '[COPA - NAVEGACAO ORIGINAL GE]',
  JSON.stringify(navegacao, null, 2)
);
const faseSelecionada = navegacao[faseCopa];
console.log('DEBUG COPA GE:', {
  faseCopa,
  navegacao,
  faseSelecionada
});
  
const slug = typeof faseSelecionada === 'string'
  ? faseSelecionada
  : (
      faseSelecionada?.slug ||
      faseSelecionada?.url ||
      faseSelecionada?.href ||
      ''
    );
  
const linkFase = slug
  ? new URL(`${slug.replace(/^\/|\/$/g, '')}/`, urlBase).href
  : null;
  
if (!slug) {
  throw new Error(
    `GE não informou o endereço da fase: ${nomesFases[faseCopa]}.`
  );
}
// CONSULTA DIRETA À API DE TABELAS DO GE
if (!resourceIdCopa) {
  throw new Error('GE não informou o identificador da Copa do Brasil.');
}

const urlFaseAPI =
  `https://api.globoesporte.globo.com/tabela/${resourceIdCopa}/fase/${encodeURIComponent(slug)}/classificacao/`;

console.log('[COPA - CONSULTA API]', {
  fase: nomesFases[faseCopa],
  resourceId: resourceIdCopa,
  slug,
  url: urlFaseAPI
});

const respostaFase = await fetch(urlFaseAPI, {
  headers: {
    'User-Agent': 'Mozilla/5.0',
    'Accept': 'application/json'
  }
});

if (!respostaFase.ok) {
  throw new Error(
    `API do GE retornou HTTP ${respostaFase.status} na fase ${nomesFases[faseCopa]}.`
  );
}

const dadosFase = await respostaFase.json();

console.log('[COPA - RESPOSTA DA API]', {
  fase: nomesFases[faseCopa],
  propriedades: Object.keys(dadosFase || {}),
  grupos: dadosFase.grupos?.length || 0,
  secoes: dadosFase.secao?.length || 0,
  jogos: dadosFase.lista_jogos?.length || 0
});

const secoes = dadosFase.secao || [];
console.log('[COPA DO BRASIL - FASE]', {
  fase: faseCopa,
  nome: nomesFases[faseCopa],
  slug: slug,
  linkFase: linkFase || null,
  totalSecoes: secoes.length,
  jogosEncontrados: secoes.reduce(
    (total, secao) => total +
      (secao.chave || []).reduce(
        (soma, chave) => soma + (chave.jogos || []).length,
        0
      ),
    0
  ),
  primeirosJogos: secoes.flatMap(secao =>
    (secao.chave || []).flatMap(chave =>
      (chave.jogos || []).map(jogo => ({
        mandante: jogo.equipes?.mandante?.nome_popular,
        visitante: jogo.equipes?.visitante?.nome_popular
      }))
    )
  ).slice(0, 5)
});
  
  // Extrai os jogos das chaves da fase
  const jogosGE = [];

  secoes.forEach(secao => {
    (secao.chave || []).forEach(chaveGE => {
      (chaveGE.jogos || []).forEach(jogo => {
        const mandante = jogo.equipes?.mandante || {};
        const visitante = jogo.equipes?.visitante || {};

        jogosGE.push({
          id: jogo.id,
          grupo: chaveGE.id || chaveGE.nome || '',
          nome_grupo: chaveGE.nome || '',

          data: jogo.data_realizacao
            ? new Date(jogo.data_realizacao).toLocaleDateString('pt-BR', {
                timeZone: 'UTC'
              })
            : '',

          hora: jogo.hora_realizacao || '',
          estadio: jogo.sede?.nome_popular || '',

          mandante: {
            id: mandante.id || '',
            nome: mandante.nome_popular || '',
            escudo: mandante.escudo || ''
          },

          visitante: {
            id: visitante.id || '',
            nome: visitante.nome_popular || '',
            escudo: visitante.escudo || ''
          },

          placar:
            jogo.placar_oficial_mandante != null &&
            jogo.placar_oficial_visitante != null
              ? {
                  mandante: Number(jogo.placar_oficial_mandante),
                  visitante: Number(jogo.placar_oficial_visitante)
                }
              : null,

         penaltis: (() => {
  const pm = jogo.placar_penaltis_mandante;
  const pv = jogo.placar_penaltis_visitante;

  if (pm !== null && pm !== undefined &&
      pv !== null && pv !== undefined) {
    return {
      mandante: Number(pm),
      visitante: Number(pv)
    };
  }

  return null;
})(),
          
          status: jogo.transmissao?.broadcast?.id === 'ENCERRADA'
            ? 'FINALIZADO'
            : jogo.jogo_ja_comecou
              ? 'EM ANDAMENTO'
              : 'AGENDADO'
        });
      });
    });
  });

  fonte = 'GE Globo';
  nome = `Copa do Brasil ${temporada}`;
  classificacao = [];
  jogos = jogosGE;

  dadosOriginais = {
    temporada,
    fases: nomesFases,
    fase_atual: faseCopa,
    nome_fase: nomesFases[faseCopa],
    total_fases: nomesFases.length,
    edicao,
    fases_navegacao: dadosGE.fases_navegacao || [],
    fase_url_encontrada: slug,
    atualizado_em: new Date().toISOString()
  };
}

    return {
      chave,
      fonte,
      competicao: nome,
      rodada: rodadaFinal,
      classificacao,
      jogos,
      grupos,
      dados_originais: dadosOriginais,
      total_jogos: jogos.length,
      atualizado_em: new Date().toISOString()
    };
  }

try {

    // ==========================================
    // ATUALIZAÇÃO MANUAL PELO ADMINISTRADOR
    // ==========================================
    if (req.method === 'POST') {

      const urlSupabase = process.env.SUPABASE_URL;
      const chaveSupabase = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!urlSupabase || !chaveSupabase) {
        return res.status(500).json({
          sucesso: false,
          erro: 'Supabase não configurado na Vercel.'
        });
      }

      const token = String(req.headers.authorization || '')
        .replace(/^Bearer\s+/i, '')
        .trim();

      if (!token) {
        return res.status(401).json({
          sucesso: false,
          erro: 'Token de acesso não informado.'
        });
      }

      // Confirma se o usuário está autenticado
      const usuarioResp = await fetch(
        `${urlSupabase}/auth/v1/user`,
        {
          headers: {
            apikey: chaveSupabase,
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!usuarioResp.ok) {
        return res.status(401).json({
          sucesso: false,
          erro: 'Usuário não autenticado.'
        });
      }

      // Confirma se o usuário é administrador
      const adminResp = await fetch(
        `${urlSupabase}/rest/v1/rpc/is_admin`,
        {
          method: 'POST',
          headers: {
            apikey: chaveSupabase,
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({})
        }
      );

      if (!adminResp.ok || await adminResp.json() !== true) {
        return res.status(403).json({
          sucesso: false,
          erro: 'Acesso permitido somente ao administrador.'
        });
      }

      const acao = req.body?.acao;

      if (acao !== 'atualizar') {
        return res.status(400).json({
          sucesso: false,
          erro: 'Ação inválida.'
        });
      }

      const tipoAtualizacao = String(
        req.body?.tipo || 'jogos'
      ).toLowerCase();

      const competicaoAtualizacao = String(
        req.body?.competicao || 'todas'
      ).toLowerCase();

      let dadosCache;

      if (tipoAtualizacao === 'jogos') {

        const selecionadas = competicaoAtualizacao === 'todas'
          ? permitidas
          : [competicaoAtualizacao];

        const resultados = await Promise.all(
          selecionadas.map(async chave => {
            try {
              return {
                sucesso: true,
                ...await consultarCompeticao(
                  chave,
                  chave === 'copa-do-brasil' ? 8 : 8
                )
              };
            } catch (erro) {
              return {
                sucesso: false,
                chave,
                erro: erro.message,
                jogos: [],
                classificacao: []
              };
            }
          })
        );

        dadosCache = {
          sucesso: true,
          tipo: 'jogos',
          competicoes: resultados,
          jogos: resultados.flatMap(item =>
            item.sucesso ? item.jogos : []
          ),
          total_competicoes: resultados.length,
          atualizado_em: new Date().toISOString()
        };

      } else if (tipoAtualizacao === 'artilharia') {

        const permitidasArtilharia = [
          'serie-b',
          'serie-c',
          'serie-d',
          'copa-do-brasil',
          'libertadores',
          'sul-americana',
          'champions',
          'europa',
          'conference',
          'premier-league',
          'la-liga',
          'serie-a-italia',
          'bundesliga',
          'ligue-1',
          'cearense',
          'paulista',
          'carioca',
          'mineiro',
          'gaucho',
          'pernambucano',
          'baiano'
        ];

        const selecionadas = competicaoAtualizacao === 'todas'
          ? permitidasArtilharia
          : [competicaoAtualizacao];

        const resultados = await Promise.all(
          selecionadas.map(async chave => {
            try {
              return {
                sucesso: true,
                ...await consultarArtilharia(chave)
              };
            } catch (erro) {
              return {
                sucesso: false,
                chave,
                total: 0,
                artilheiros: [],
                erro: erro.message
              };
            }
          })
        );

        dadosCache = {
          sucesso: true,
          tipo: 'artilharia',
          competicoes: resultados,
          total_competicoes: resultados.length,
          total_artilheiros: resultados.reduce(
            (total, item) =>
              total + (item.artilheiros || []).length,
            0
          ),
          atualizado_em: new Date().toISOString()
        };

      } else {
        return res.status(400).json({
          sucesso: false,
          erro: 'Tipo inválido. Utilize jogos ou artilharia.'
        });
      }

      // Grava os dados atualizados no Supabase
      const chaveCache = `${tipoAtualizacao}:${competicaoAtualizacao}`;

      const gravarResp = await fetch(
        `${urlSupabase}/rest/v1/tvfp_cache_competicoes?on_conflict=chave`,
        {
          method: 'POST',
          headers: {
            apikey: chaveSupabase,
            Authorization: `Bearer ${chaveSupabase}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal'
          },
          body: JSON.stringify({
            chave: chaveCache,
            dados: dadosCache,
            atualizado_em: new Date().toISOString()
          })
        }
      );

      if (!gravarResp.ok) {
        const erroBanco = await gravarResp.text();

        throw new Error(
          `Erro ao gravar cache no Supabase: ${erroBanco}`
        );
      }

      return res.status(200).json({
        sucesso: true,
        mensagem: 'Atualização concluída e salva no Supabase.',
        chave: chaveCache,
        atualizado_em: dadosCache.atualizado_em,
        total_competicoes: dadosCache.total_competicoes
      });
    }

    // ==========================================
    // CONSULTAS GET EXISTENTES
    // ==========================================

    const tipo = String(req.query.tipo || 'jogos').toLowerCase();

    if (tipo === 'artilharia') {
      const permitidasArtilharia = [
        'serie-b',
        'serie-c',
        'serie-d',
        'copa-do-brasil',
        'libertadores',
        'sul-americana',
        'champions',
        'europa',
        'conference',
        'premier-league',
        'la-liga',
        'serie-a-italia',
        'bundesliga',
        'ligue-1',
        'cearense',
        'paulista',
        'carioca',
        'mineiro',
        'gaucho',
        'pernambucano',
        'baiano'
      ];

      const selecionadasArtilharia = competicao === 'todas'
        ? permitidasArtilharia
        : [competicao];

      const resultadosArtilharia = await Promise.all(
        selecionadasArtilharia.map(async chave => {
          try {
            return {
              sucesso: true,
              ...await consultarArtilharia(chave)
            };
          } catch (erro) {
            console.warn('[ARTILHARIA INDISPONÍVEL]', chave, erro.message);

            return {
              sucesso: true,
              chave,
              total: 0,
              artilheiros: [],
              sem_dados: true,
              mensagem: 'Artilharia indisponível nesta competição.'
            };
          }
        })
      );

      return res.status(200).json({
        sucesso: true,
        central: 'TVFP ESPORTES',
        tipo: 'artilharia',
        competicoes: resultadosArtilharia,
        total_competicoes: resultadosArtilharia.length,
        total_artilheiros: resultadosArtilharia.reduce(
          (total, item) => total + item.artilheiros.length,
          0
        ),
        falhas: resultadosArtilharia
          .filter(item => !item.sucesso)
          .map(item => ({
            competicao: item.chave,
            erro: item.erro
          })),
        atualizado_em: new Date().toISOString()
      });
    }

    if (competicao !== 'todas' && !permitidas.includes(competicao)) {
      return res.status(400).json({
        sucesso: false,
        erro: 'Competição não reconhecida.',
        competicoes_disponiveis: ['todas', ...permitidas]
      });
    }

    const selecionadas = competicao === 'todas'
      ? permitidas
      : [competicao];

    const resultados = await Promise.all(
      selecionadas.map(async chave => {
        try {
          return {
            sucesso: true,
          ...await consultarCompeticao(
  chave,
  chave === 'brasileirao-a'
    ? (req.query.rodada ? Number(req.query.rodada) : undefined)
    : chave === 'copa-do-brasil'
      ? Number(req.query.fase ?? 8)
      : 8
)
          };
        } catch (erro) {
          return {
            sucesso: false,
            chave,
            erro: erro.message,
            jogos: [],
            classificacao: []
          };
        }
      })
    );

    const jogos = resultados.flatMap(item =>
      item.sucesso ? item.jogos : []
    );

    return res.status(200).json({
      sucesso: true,
      central: 'TVFP ESPORTES',
      competicoes: resultados,
      jogos,
      total_competicoes: resultados.length,
      total_jogos: jogos.length,
      falhas: resultados
        .filter(item => !item.sucesso)
        .map(item => ({
          competicao: item.chave,
          erro: item.erro
        })),
      atualizado_em: new Date().toISOString()
    });

       } catch (erro) {
    console.error('Erro na Central Geral:', erro);

    return res.status(502).json({
      sucesso: false,
      erro: erro.message
    });
  }
};
