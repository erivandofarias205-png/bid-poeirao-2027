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
     visivel: el.style.display !== 'none',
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
      substituicao: lerArte('substituicao')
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

})();
