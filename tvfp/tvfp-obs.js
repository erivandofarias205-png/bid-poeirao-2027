// TVFP — Artes exclusivas para OBS e PRISM
(function () {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(window.location.search);
  const tipo = params.get('tvfp-arte-obs');
// ATIVA O MODO OBS IMEDIATAMENTE
if (tipo === 'geral') {
  document.documentElement.classList.add('tvfp-modo-obs');

  if (document.body) {
    document.body.classList.add('tvfp-modo-obs');
  }

  const estiloInicialOBS = document.createElement('style');

  estiloInicialOBS.textContent = `
    html.tvfp-modo-obs,
    html.tvfp-modo-obs body {
      background: transparent !important;
      background-color: transparent !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: hidden !important;
    }

    html.tvfp-modo-obs body > *:not(.tvfp-obs-alvo) {
      display: none !important;
    }
  `;

  document.head.appendChild(estiloInicialOBS);
}
  
  const artes = {
    placar: $('tvfpArtePlacarOBS'),
    entrevista: $('tvfpEntPreview'),
    substituicao: $('tvfpSubPreview')
  };

  const campos = {
    entrevista: {
      textos: [
        'tvfpEntNomePreview',
        'tvfpEntFuncaoPreview',
        'tvfpEntEquipePreview'
      ],
      imagens: [
        'tvfpEntFotoPreview',
        'tvfpEntEscudoPreview'
      ]
    },
    substituicao: {
      textos: [
        'tvfpSubEquipePreview',
        'tvfpSubSaiPreview',
        'tvfpSubEntraPreview',
        'tvfpSubTempoPreview'
      ],
      imagens: [
        'tvfpSubFotoSaiPreview',
        'tvfpSubFotoEntraPreview',
        'tvfpSubEscudoPreview'
      ]
    }
  };
  // ARTE DO GOL NO OBS
  artes.gol = $('golPreviewTVFP');

  campos.gol = {
    textos: [
      'golNomePreview',
      'golEquipePreview',
      'golNumeroPreview'
    ],
    imagens: [
      'golEscudoPreview'
    ]
  };
  function lerTexto(id) {
    return $(id)?.textContent?.trim() || '';
  }

  function lerValor(id) {
    return $(id)?.value?.trim() || '';
  }

  function lerImagem(id) {
    return $(id)?.getAttribute('src') || '';
  }

  function reduzirImagem(id) {
    const img = $(id);
    const src = lerImagem(id);

    if (!img || !src || !img.complete || !img.naturalWidth) {
      return src;
    }

    try {
      const escala = Math.min(
        1,
        400 / Math.max(img.naturalWidth, img.naturalHeight)
      );

      const canvas = document.createElement('canvas');

      canvas.width = Math.round(img.naturalWidth * escala);
      canvas.height = Math.round(img.naturalHeight * escala);

      canvas.getContext('2d').drawImage(
        img, 0, 0, canvas.width, canvas.height
      );

      return canvas.toDataURL('image/png');

    } catch (erro) {
      return src;
    }
  }

  function lerArte(nome) {
    const el = artes[nome];

    if (!el) return null;

    const dados = {
    visivel: nome === 'substituicao'
  ? el.dataset.obsVisivel === 'true'
  : el.style.display !== 'none',
      textos: {},
      imagens: {},
      modelo: el.dataset.modelo || '',
      formato: el.dataset.formato || '',
      animacao: el.dataset.animacao || '',
      borda: el.style.borderLeftColor || ''
    };

    campos[nome].textos.forEach(id => {
      dados.textos[id] = lerTexto(id);
    });

    campos[nome].imagens.forEach(id => {
      dados.imagens[id] = reduzirImagem(id);
    });

    return dados;
  }

  function aplicarArte(nome, dados) {
    const el = artes[nome];

    if (!el || !dados) return;

    campos[nome].textos.forEach(id => {
      if ($(id)) {
        $(id).textContent = dados.textos?.[id] || '';
      }
    });

    campos[nome].imagens.forEach(id => {
      const img = $(id);
      const src = dados.imagens?.[id];

      if (!img) return;

      if (src) {
        if (img.getAttribute('src') !== src) {
          img.setAttribute('src', src);
        }
        img.style.display = 'block';
      } else {
        img.removeAttribute('src');
        img.style.display = 'none';
      }
    });

    ['modelo', 'formato', 'animacao'].forEach(campo => {
      if (dados[campo]) {
        el.dataset[campo] = dados[campo];
      }
    });

    if (dados.borda) {
      el.style.borderLeftColor = dados.borda;
    }

if (tipo === nome || tipo === 'geral') {
  const display = nome === 'entrevista'
        ? 'flex'
        : 'block';

      el.style.setProperty(
        'display',
        dados.visivel ? display : 'none',
        'important'
      );
    }
  }

  // CENTRAL DE ARTES — LINK ÚNICO OBS
if (tipo && (artes[tipo] || tipo === 'geral')) {
  const modoGeral = tipo === 'geral';

  document.body.classList.add('tvfp-modo-obs');

  const selecionadas = modoGeral
    ? Object.keys(artes)
    : [tipo];

  selecionadas.forEach(nome => {
    const alvo = artes[nome];

    if (!alvo) return;

    document.body.appendChild(alvo);
    alvo.classList.add('tvfp-obs-alvo');

    alvo.style.setProperty(
      'display',
      nome === 'placar' ? 'grid' : 'none',
      'important'
    );
  });

  const estilo = document.createElement('style');

  estilo.textContent = `
    html,
    body.tvfp-modo-obs {
      background: transparent !important;
      background-color: transparent !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: hidden !important;
    }

    body.tvfp-modo-obs > *:not(.tvfp-obs-alvo) {
      display: none !important;
    }

    body.tvfp-modo-obs > .tvfp-obs-alvo {
      position: fixed !important;
      left: 0 !important;
      right: 0 !important;
      margin: 0 auto !important;
      box-sizing: border-box !important;
    }

    body.tvfp-modo-obs > #tvfpArtePlacarOBS {
      bottom: 30px !important;
      width: min(1100px, 96vw) !important;
      z-index: 10;
    }

    body.tvfp-modo-obs > #tvfpEntPreview {
      bottom: 190px !important;
      width: min(900px, 96vw) !important;
      z-index: 20;
    }

    body.tvfp-modo-obs > #tvfpSubPreview {
      bottom: 190px !important;
      width: min(900px, 96vw) !important;
      z-index: 20;
    }
  `;

  document.head.appendChild(estilo);
}
  // ==========================================
// CENTRAL COMPLETA DE ARTES OBS
// ==========================================

const extrasOBS = {
  gol: {
    id: 'golPreviewTVFP',
    titulo: '⚽ GOL',
    x: 15, y: 65, tamanho: 65
  },
  cartao: {
    id: 'tvfpCartaoPreview',
    titulo: '🟨 CARTÕES',
    x: 15, y: 65, tamanho: 65
  },
  escalacao: {
    id: 'visualizacaoEscalacaoTVFP',
    titulo: '👥 ESCALAÇÕES',
    x: 10, y: 20, tamanho: 80
  },
  escudos: {
    id: 'tvfpGIFCanvas',
    titulo: '🛡️ ESCUDOS E MASCOTES',
    x: 15, y: 15, tamanho: 70
  },
  png: {
    id: 'tvfpArteCanvas',
    titulo: '🖼️ ARTES PNG',
    x: 15, y: 15, tamanho: 70
  },
  entrada3d: {
    id: 'tvfp3DPalco',
    titulo: '✨ ENTRADA 3D',
    x: 15, y: 15, tamanho: 70
  }
};

const visibilidadeOBS = {};
const assinaturaExtras = {};
let bloqueioExtras = false;

function lerPosicoesOBS() {
  try {
    return JSON.parse(
      localStorage.getItem('tvfp_posicao_artes')
    ) || {};
  } catch (e) {
    return {};
  }
}

function copiarArteOBS(el) {
  if (!el) return '';

  const copia = el.cloneNode(true);

  // Copia imagens dos canvas.
  if (el.tagName === 'CANVAS') {
    try {
      const img = document.createElement('img');
      img.src = el.toDataURL('image/png');
      img.style.width = '100%';
      return img.outerHTML;
    } catch (e) {
      return '';
    }
  }

  // Copia a aparência visual da arte.
  const originais = [el, ...el.querySelectorAll('*')];
  const copias = [copia, ...copia.querySelectorAll('*')];

  originais.forEach((original, i) => {
    const destino = copias[i];
    if (!destino) return;

    const css = getComputedStyle(original);

    [
      'display',
      'flex',
      'flexDirection',
      'alignItems',
      'justifyContent',
      'gap',
      'color',
      'fontSize',
      'fontWeight',
      'fontStyle',
      'textAlign',
      'textTransform',
      'lineHeight',
      'padding',
      'margin',
      'border',
      'borderRadius',
      'background',
      'boxShadow',
      'objectFit'
    ].forEach(prop => {
      destino.style[prop] = css[prop];
    });

    if (original.tagName === 'IMG' && original.src) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = original.naturalWidth;
        canvas.height = original.naturalHeight;

        canvas.getContext('2d').drawImage(
          original, 0, 0
        );

        destino.src = canvas.toDataURL('image/png');
      } catch (e) {}
    }
  });

  copia.style.display = 'block';
  copia.style.width = '100%';
  copia.style.margin = '0';
  copia.style.position = 'relative';

  return copia.outerHTML;
}

function lerExtrasOBS() {
  const dados = {};

  Object.entries(extrasOBS).forEach(([nome, config]) => {
    const el = $(config.id);

    dados[nome] = {
      visivel: visibilidadeOBS[nome] === true,
      html: copiarArteOBS(el)
    };
  });

  dados.posicoes = lerPosicoesOBS();

  return dados;
}

function aplicarExtrasOBS(dados) {
  if (!dados || !tipo) return;

  Object.entries(extrasOBS).forEach(([nome, config]) => {
    let camada = $('obsExtra_' + nome);

    if (!camada) {
      camada = document.createElement('div');
      camada.id = 'obsExtra_' + nome;
      camada.className = 'tvfp-obs-alvo';
      document.body.appendChild(camada);
    }

    const arte = dados[nome];

    if (!arte) {
      camada.style.display = 'none';
      return;
    }

    if (
      tipo !== 'geral' &&
      tipo !== nome
    ) {
      camada.style.display = 'none';
      return;
    }

    if (assinaturaExtras[nome] !== arte.html) {
      camada.innerHTML = arte.html || '';
      assinaturaExtras[nome] = arte.html;
    }

    const pos = dados.posicoes?.[nome] || config;

    camada.style.cssText = `
      display:${arte.visivel ? 'block' : 'none'} !important;
      position:fixed !important;
      left:${pos.x}% !important;
      top:${pos.y}% !important;
      width:${pos.tamanho}% !important;
      z-index:50 !important;
      background:transparent !important;
      margin:0 !important;
      padding:0 !important;
      pointer-events:none !important;
    `;
  });

  // Posicionamento sincronizado das artes antigas.
  const antigas = {
    placar: 'tvfpArtePlacarOBS',
    entrevista: 'tvfpEntPreview',
    substituicao: 'tvfpSubPreview'
  };

  Object.entries(antigas).forEach(([nome, id]) => {
    const pos = dados.posicoes?.[nome];
    const el = $(id);

    if (!pos || !el) return;

    el.style.setProperty(
      'position', 'fixed', 'important'
    );

    el.style.setProperty(
      'left', pos.x + '%', 'important'
    );

    el.style.setProperty(
      'top', pos.y + '%', 'important'
    );

    el.style.setProperty(
      'width', pos.tamanho + '%', 'important'
    );

    el.style.setProperty(
      'right', 'auto', 'important'
    );

    el.style.setProperty(
      'bottom', 'auto', 'important'
    );

    el.style.setProperty(
      'margin', '0', 'important'
    );
  });
}

// Botões independentes de exibir e ocultar.
if (!tipo) {
  const painelExtras = document.createElement('div');

  painelExtras.style.cssText = `
    padding:15px;
    margin:15px 0;
    background:#0b1730;
    border:2px solid #d7b96c;
    border-radius:12px;
  `;

  painelExtras.innerHTML = `
    <h2 style="color:#ffd700;text-align:center">
      🎬 CONTROLE DAS ARTES OBS
    </h2>
    <div id="obsBotoesExtras"
      style="
        display:grid;
        grid-template-columns:repeat(2,1fr);
        gap:8px
      ">
    </div>
  `;

function colocarControleNoEstudio() {
  const destino = $('tvfpAreaModulosEstudio');

  if (!destino) return;

  destino.appendChild(painelExtras);
}

if (document.readyState === 'loading') {
  document.addEventListener(
    'DOMContentLoaded',
    colocarControleNoEstudio
  );
} else {
  colocarControleNoEstudio();
}

  Object.entries(extrasOBS).forEach(([nome, config]) => {
    const area = document.createElement('div');

    area.innerHTML = `
      <button type="button"
        data-exibir="${nome}"
        style="
          width:100%;
          padding:12px;
          background:#166534;
          color:white;
          border:0;
          border-radius:7px;
          margin-bottom:5px;
        ">
        ▶ ${config.titulo}
      </button>

      <button type="button"
        data-ocultar="${nome}"
        style="
          width:100%;
          padding:10px;
          background:#991b1b;
          color:white;
          border:0;
          border-radius:7px;
        ">
        ✕ OCULTAR
      </button>
    `;

    $('obsBotoesExtras')?.appendChild(area);

    area.querySelector('[data-exibir]').onclick = () => {
      visibilidadeOBS[nome] = true;
      ultimaAssinatura = '';
      agendar();
    };

    area.querySelector('[data-ocultar]').onclick = () => {
      visibilidadeOBS[nome] = false;
      ultimaAssinatura = '';
      agendar();
    };
  });

  const ocultarTudo = document.createElement('button');

  ocultarTudo.textContent = '✕ OCULTAR TODAS AS ARTES';

  ocultarTudo.style.cssText = `
    width:100%;
    padding:14px;
    margin-top:12px;
    background:#b91c1c;
    color:white;
    border:0;
    border-radius:8px;
    font-weight:bold;
  `;

  painelExtras.appendChild(ocultarTudo);

  ocultarTudo.onclick = () => {
    Object.keys(extrasOBS).forEach(nome => {
      visibilidadeOBS[nome] = false;
    });

    ['tvfpEntOcultar', 'tvfpSubOcultar']
      .forEach(id => $(id)?.click());

    ultimaAssinatura = '';
    agendar();
  };

  // Atualiza fotos, textos e escudos alterados.
  Object.values(extrasOBS).forEach(config => {
    const el = $(config.id);

    if (!el) return;

    const observer = new MutationObserver(() => {
      if (visibilidadeOBS[
        Object.keys(extrasOBS).find(
          nome => extrasOBS[nome] === config
        )
      ]) {
        agendar();
      }
    });

    observer.observe(el, {
      childList:true,
      subtree:true,
      characterData:true,
      attributes:true
    });
  });
}
  // SINCRONIZAÇÃO COM SUPABASE
  if (typeof tvfpSupabase === 'undefined') {
    console.error('Supabase TVFP não encontrado.');
    return;
  }

  const rpcOriginal = tvfpSupabase.rpc.bind(tvfpSupabase);

  let timer = null;
  let ultimaAssinatura = '';

  async function enviar() {
    const conexao = window.tvfpOverlayControlador;

    if (!conexao || tipo) return;

    const estado = {
      nomeCasa: lerValor('tvfpTimeCasa'),
      nomeVisitante: lerValor('tvfpTimeVisitante'),
      golsCasa: lerTexto('tvfpGolsCasa'),
      golsVisitante: lerTexto('tvfpGolsVisitante'),
      relogio: lerTexto('tvfpRelogioPlacar'),
      periodo: lerTexto('tvfpPeriodoPlacar'),
      formatoPlacar: lerValor('tvfpFormatoPlacar'),
      modeloPlacar:
        document.querySelector('.tvfp-modelo-ativo')
          ?.dataset.modelo || 'brasileirao',
      escudoCasa: reduzirImagem('tvfpEscudoCasaPreview'),
      escudoVisitante: reduzirImagem('tvfpEscudoVisitantePreview'),
     entrevista: lerArte('entrevista'),
substituicao: lerArte('substituicao'),
extras: lerExtrasOBS()
    };

    const assinatura = JSON.stringify(estado);

    if (assinatura === ultimaAssinatura) return;

    const resposta = await rpcOriginal(
      'tvfp_atualizar_overlay',
      {
        p_id: conexao.id,
        p_codigo: conexao.codigo,
        p_estado: estado
      }
    );

    if (resposta.error) {
      console.error(
        'Erro ao transmitir overlay:',
        resposta.error
      );
      throw resposta.error;
    }

    ultimaAssinatura = assinatura;
  }

  function agendar() {
    if (tipo || !window.tvfpOverlayControlador) return;

    clearTimeout(timer);
    timer = setTimeout(enviar, 400);
  }

  tvfpSupabase.rpc = async function (nome, args) {
    const resposta = await rpcOriginal(nome, args);

    if (
      nome === 'tvfp_ler_overlay' &&
      resposta.data &&
      !window.tvfpOverlayControlador
    ) {
     if (!tipo || tipo === 'geral' || tipo === 'entrevista') {
        aplicarArte(
          'entrevista',
          resposta.data.entrevista
        );
      }

if (!tipo || tipo === 'geral' || tipo === 'substituicao') {
  aplicarArte(
          'substituicao',
         resposta.data.substituicao
        );
      }

      aplicarExtrasOBS(resposta.data.extras);

      setTimeout(() => {
        aplicarExtrasOBS(resposta.data.extras);
      }, 150);
    }
    if (
      nome === 'tvfp_gerar_pareamento_overlay' &&
      !resposta.error
    ) {
      agendar();
    }

    return resposta;
  };

  // O receptor não deve observar as próprias alterações.
  if (!tipo) {
    const observar = new MutationObserver(agendar);

    const opcoes = {
      childList: true,
      characterData: true,
      attributes: true,
      subtree: true
    };

    [
      'tvfpGolsCasa',
      'tvfpGolsVisitante',
      'tvfpRelogioPlacar',
      'tvfpPeriodoPlacar',
      'tvfpEscudoCasaPreview',
      'tvfpEscudoVisitantePreview',
      'tvfpEntPreview',
      'tvfpSubPreview'
    ].forEach(id => {
      const elemento = $(id);

      if (elemento) {
        observar.observe(elemento, opcoes);
      }
    });

    [
      'tvfpTimeCasa',
      'tvfpTimeVisitante',
      'tvfpFormatoPlacar'
    ].forEach(id => {
      $(id)?.addEventListener('input', agendar);
      $(id)?.addEventListener('change', agendar);
    });

    $('tvfpGaleriaModelos')
      ?.addEventListener('click', agendar);
    $('tvfpEntExibir')?.addEventListener('click', function () {

  setTimeout(function () {

    if (!window.tvfpOverlayControlador) {
      $('tvfpEntMensagem').textContent =
        'Conecte o controlador ao OBS primeiro.';
      return;
    }

    ultimaAssinatura = '';

    enviar()
      .then(function () {
        $('tvfpEntMensagem').textContent =
          'Entrevista enviada ao OBS.';
      })
      .catch(function (erro) {
        console.error('Erro ao enviar entrevista:', erro);

        $('tvfpEntMensagem').textContent =
          'Erro ao enviar entrevista ao OBS.';
      });

  }, 100);

});
  }
// CENTRAL DE POSICIONAMENTO DAS ARTES
if (!tipo) {

  const chavePosicao = 'tvfp_posicao_artes';

  const posicoesPadrao = {
  placar: { x: 15, y: 8, tamanho: 45 },
  entrevista: { x: 10, y: 72, tamanho: 80 },
  substituicao: { x: 10, y: 35, tamanho: 80 },
  gol: { x: 15, y: 65, tamanho: 65 },
  cartao: { x: 15, y: 65, tamanho: 65 },
  escalacao: { x: 10, y: 20, tamanho: 80 },
  escudos: { x: 15, y: 15, tamanho: 70 },
  png: { x: 15, y: 15, tamanho: 70 },
  entrada3d: { x: 15, y: 15, tamanho: 70 }
};

  let posicoes = JSON.parse(
    localStorage.getItem(chavePosicao)
  ) || posicoesPadrao;

  const botaoPosicao = document.createElement('button');

  botaoPosicao.textContent =
    '🎯 CENTRAL DE POSICIONAMENTO DAS ARTES';

  botaoPosicao.style.cssText = `
    display:block;
    width:100%;
    padding:15px;
    margin:15px 0;
    background:#111;
    color:#ffd700;
    border:2px solid #ffd700;
    border-radius:10px;
    font-weight:bold;
    cursor:pointer;
  `;

  const painelPosicao = document.createElement('div');

  painelPosicao.style.cssText = `
    display:none;
    background:#101020;
    color:white;
    padding:15px;
    border:2px solid #ffd700;
    border-radius:12px;
    margin:15px 0;
  `;

  painelPosicao.innerHTML = `
    <h2 style="color:#ffd700">
      🎯 POSICIONAMENTO DAS ARTES
    </h2>

    <p>Arraste as artes com o dedo para posicionar.</p>

    <div id="tvfpTelaPosicao" style="
      position:relative;
      width:100%;
      aspect-ratio:16/9;
      background:#000;
      border:1px solid #ffd700;
      overflow:hidden;
      touch-action:none;
    ">

      <div data-arte="placar" style="
        position:absolute;
        background:#1247aa;
        color:white;
        padding:6px;
        border-radius:5px;
        text-align:center;
        touch-action:none;
        cursor:move;
        font-size:10px;
      ">⚽ PLACAR</div>

      <div data-arte="entrevista" style="
        position:absolute;
        background:#222;
        border-left:4px solid gold;
        color:white;
        padding:8px;
        touch-action:none;
        cursor:move;
        font-size:10px;
      ">🎤 ENTREVISTA</div>

      <div data-arte="substituicao" style="
        position:absolute;
        background:#164d25;
        color:white;
        padding:8px;
        touch-action:none;
        cursor:move;
        font-size:10px;
      ">🔄 SUBSTITUIÇÃO</div>

    </div>

    <p>Selecione a arte:</p>

    <select id="tvfpSelecionarArtePosicao" style="
      width:100%;
      padding:10px;
      margin-bottom:10px;
    ">
      <option value="placar">Placar</option>
      <option value="entrevista">Entrevista</option>
      <option value="substituicao">Substituição</option>
    <option value="gol">⚽ Gol</option>
<option value="cartao">🟨 Cartões</option>
<option value="escalacao">👥 Escalações</option>
<option value="escudos">🛡️ Escudos e mascotes</option>
<option value="png">🖼️ Artes PNG</option>
<option value="entrada3d">✨ Entrada 3D</option>
    </select>

    <p>Tamanho da arte</p>

    <input type="range"
      id="tvfpTamanhoArtePosicao"
      min="15"
      max="100"
      style="width:100%">

    <button id="tvfpSalvarPosicao" style="
      width:100%;
      padding:14px;
      margin-top:15px;
      background:#16803c;
      color:white;
      border:0;
      border-radius:8px;
      font-weight:bold;
    ">💾 SALVAR POSICIONAMENTO</button>

    <button id="tvfpFecharPosicao" style="
      width:100%;
      padding:12px;
      margin-top:10px;
    ">FECHAR</button>

    <p id="tvfpMensagemPosicao"></p>
  `;

  const painelReferencia =
    $('painelRecolhivelPlacar');

  if (painelReferencia) {
    painelReferencia.after(botaoPosicao);
    botaoPosicao.after(painelPosicao);
  }

  const tela = $('tvfpTelaPosicao');
  const seletor = $('tvfpSelecionarArtePosicao');
  const tamanho = $('tvfpTamanhoArtePosicao');

  function desenharPosicoes() {

    Object.keys(posicoes).forEach(nome => {

      const elemento = tela.querySelector(
        `[data-arte="${nome}"]`
      );

      if (!elemento) return;

      const p = posicoes[nome];

      elemento.style.left = p.x + '%';
      elemento.style.top = p.y + '%';
      elemento.style.width = p.tamanho + '%';

    });

    tamanho.value =
      posicoes[seletor.value].tamanho;
  }

  tela.querySelectorAll('[data-arte]')
    .forEach(elemento => {

      elemento.addEventListener(
        'pointerdown',
        function (evento) {

          evento.preventDefault();

          const nome = elemento.dataset.arte;
          seletor.value = nome;

          const inicioX = evento.clientX;
          const inicioY = evento.clientY;

          const posicaoX = posicoes[nome].x;
          const posicaoY = posicoes[nome].y;

          elemento.setPointerCapture(
            evento.pointerId
          );

          elemento.onpointermove = function (e) {

            const dx =
              (e.clientX - inicioX) /
              tela.clientWidth * 100;

            const dy =
              (e.clientY - inicioY) /
              tela.clientHeight * 100;

            posicoes[nome].x = Math.max(
              0,
              Math.min(
                100 - posicoes[nome].tamanho,
                posicaoX + dx
              )
            );

            posicoes[nome].y = Math.max(
              0,
              Math.min(90, posicaoY + dy)
            );

            desenharPosicoes();
          };

          elemento.onpointerup = function () {
            elemento.onpointermove = null;
          };

          desenharPosicoes();
        }
      );
    });

  seletor.addEventListener(
    'change',
    desenharPosicoes
  );

  tamanho.addEventListener(
    'input',
    function () {

      const nome = seletor.value;

      posicoes[nome].tamanho =
        Number(tamanho.value);

      posicoes[nome].x = Math.min(
        posicoes[nome].x,
        100 - posicoes[nome].tamanho
      );

      desenharPosicoes();
    }
  );

  botaoPosicao.onclick = function () {

    painelPosicao.style.display =
      painelPosicao.style.display === 'none'
        ? 'block'
        : 'none';

    desenharPosicoes();
  };

  $('tvfpSalvarPosicao').onclick = function () {

    localStorage.setItem(
      chavePosicao,
      JSON.stringify(posicoes)
    );

    ultimaAssinatura = '';
agendar();
    
    $('tvfpMensagemPosicao').textContent =
      'Posicionamento salvo com sucesso!';
  };

  $('tvfpFecharPosicao').onclick = function () {
    painelPosicao.style.display = 'none';
  };

}
})();
