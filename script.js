document.addEventListener('DOMContentLoaded', () => {
  // Referencias a elementos del DOM
  const menuPrincipal = document.getElementById('menu-principal');
  const pantallaJuego = document.getElementById('pantalla-juego');
  const btnHome = document.getElementById('btn-home');
  const btnSonido = document.getElementById('btn-sonido');
  const tituloJuego = document.getElementById('titulo-juego');
  const instruccionesJuego = document.getElementById('instrucciones-juego');
  const areaJuego = document.getElementById('area-juego');
  const tarjetas = document.querySelectorAll('.card');
  const cardsGrid = document.querySelector('.cards-grid');

  // Referencias selector de modo (Fácil vs Frustrante)
  const btnModoFacil = document.getElementById('btn-modo-facil');
  const btnModoFrustrante = document.getElementById('btn-modo-frustrante');
  const logoTexto = document.getElementById('logo-texto');
  const tituloPrincipal = document.getElementById('titulo-principal');
  const subtituloPrincipal = document.getElementById('subtitulo-principal');

  // Popup molesto
  const popupFrustrante = document.getElementById('popup-frustrante');
  const btnCerrarPopupTrampa = document.getElementById('btn-cerrar-popup-trampa');
  const btnRechazarPopup = document.getElementById('btn-rechazar-popup');

  // Screamer aleatorio (agregá acá las rutas o URLs de tus imágenes)
  const SCREAMER_IMAGENES = [
    // 'img/scream1.jpg',
    // 'img/scream2.png',
    // 'img/scream3.webp'
  ];
  const screamerOverlay = document.getElementById('screamer-overlay');
  const screamerImg = document.getElementById('screamer-img');
  let timerScreamer = null;
  let timeoutOcultarScreamer = null;

  let modoFrustrante = false;
  let juegoActualNombre = null;
  let clicksParaCerrarPopup = 0;
  let escapesBtnHome = 0;
  let intentosVolverFacil = 0;

  function crearIconoBasketCanvas() {
    const c = document.createElement('canvas');
    c.width = 76;
    c.height = 76;
    c.className = 'card-icon';
    c.style.width = '68px';
    c.style.height = '68px';
    c.style.marginBottom = '0.75rem';
    c.style.filter = 'drop-shadow(0 8px 16px rgba(249, 115, 22, 0.35))';

    const ctx = c.getContext('2d');

    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(46, 20, 15, 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(248, 250, 252, 0.7)';
    ctx.lineWidth = 1.4;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(46 + i * 5, 23);
      ctx.lineTo(46 + i * 3.5, 36);
      ctx.stroke();
    }

    const r = 18;
    const bx = 32;
    const by = 48;
    const grad = ctx.createRadialGradient(bx - 5, by - 6, 2, bx, by, r);
    grad.addColorStop(0, '#fb923c');
    grad.addColorStop(0.6, '#ea580c');
    grad.addColorStop(1, '#7c2d12');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(bx - r, by);
    ctx.lineTo(bx + r, by);
    ctx.moveTo(bx, by - r);
    ctx.lineTo(bx, by + r);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bx - 12, by, 12, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bx + 12, by, 12, Math.PI * 0.6, Math.PI * 1.4);
    ctx.stroke();

    return c;
  }

  const tarjetaCarrera = document.querySelector('.card[data-juego="carrera"]');
  if (tarjetaCarrera) {
    const iconoActual = tarjetaCarrera.querySelector('.card-icon, svg');
    if (iconoActual) {
      iconoActual.replaceWith(crearIconoBasketCanvas());
    }
  }

  // =========================================================================
  // CAMBIO DE MODO: FÁCIL VS FRUSTRANTE
  // =========================================================================
  function aplicarModo(esFrustrante) {
    if (!esFrustrante && modoFrustrante && intentosVolverFacil < 2) {
      intentosVolverFacil += 1;
      audioManager.colision();
      btnModoFacil.textContent = `✨ ¿Seguro? (${3 - intentosVolverFacil})`;
      return;
    }

    intentosVolverFacil = 0;
    btnModoFacil.textContent = '✨ Página Fácil';
    modoFrustrante = esFrustrante;

    if (modoFrustrante) {
      document.body.classList.add('modo-frustrante');
      btnModoFrustrante.classList.add('active');
      btnModoFacil.classList.remove('active');

      logoTexto.textContent = 'Arcade ESET';
      tituloPrincipal.textContent = '¡BUENA SUERTE INTENTANDO JUGAR!';
      subtituloPrincipal.textContent = 'Hacé clic si podés... los botones tienen vida propia.';
      btnHome.textContent = 'Salir (si te deja)';

      clicksParaCerrarPopup = 0;
      btnCerrarPopupTrampa.textContent = 'Aceptar (Faltan 5 clics)';
      btnCerrarPopupTrampa.style.transform = 'none';
      popupFrustrante.classList.remove('hidden');
    } else {
      detenerScreamer();
      document.body.classList.remove('modo-frustrante');
      btnModoFacil.classList.add('active');
      btnModoFrustrante.classList.remove('active');

      logoTexto.textContent = '🎮 Arcade ESET';
      tituloPrincipal.textContent = 'Seleccioná un Juego';
      subtituloPrincipal.textContent = 'Elegí cualquiera de las opciones para empezar a jugar.';
      btnHome.textContent = '← Volver al Menú';
      btnHome.style.transform = 'none';
      btnSonido.textContent = audioManager.estaHabilitado() ? '🔊 Sonido: ON' : '🔇 Sonido: OFF';
      popupFrustrante.classList.add('hidden');

      document.querySelectorAll('.btn-jugar-card').forEach(btn => {
        btn.style.transform = 'translate(0px, 0px)';
      });
    }

    if (juegoActualNombre) {
      cargarJuego(juegoActualNombre);
    }
  }

  btnModoFacil.addEventListener('click', () => aplicarModo(false));
  btnModoFrustrante.addEventListener('click', () => aplicarModo(true));

  // Lógica del cartel molesto en modo frustrante
  btnCerrarPopupTrampa.addEventListener('click', () => {
    clicksParaCerrarPopup += 1;
    audioManager.colision();
    if (clicksParaCerrarPopup < 5) {
      btnCerrarPopupTrampa.textContent = `Aceptar (Faltan ${5 - clicksParaCerrarPopup} clics)`;
      btnCerrarPopupTrampa.style.transform = `translate(${(Math.random() - 0.5) * 110}px, ${(Math.random() - 0.5) * 45}px)`;
      const acciones = popupFrustrante.querySelector('.frustrating-popup-actions');
      if (acciones && Math.random() < 0.5) {
        acciones.appendChild(acciones.firstElementChild);
      }
    } else {
      popupFrustrante.classList.add('hidden');
      btnCerrarPopupTrampa.style.transform = 'none';
    }
  });

  btnRechazarPopup.addEventListener('click', () => {
    audioManager.colision();
    clicksParaCerrarPopup = 0;
    btnCerrarPopupTrampa.textContent = 'Aceptar (Faltan 5 clics)';
    alert('ERROR 404: No podés rechazar los términos. ¡Se reinició el contador de aceptación!');
  });

  // Sabotaje en las tarjetas del menú cuando está activo el modo frustrante
  tarjetas.forEach(tarjeta => {
    const btnJugar = tarjeta.querySelector('.btn-jugar-card');
    let escapes = 0;

    btnJugar.addEventListener('mouseenter', () => {
      if (!modoFrustrante) return;
      if (escapes < 6) {
        escapes += 1;
        const rx = (Math.random() - 0.5) * 180;
        const ry = (Math.random() - 0.5) * 85;
        btnJugar.style.transform = `translate(${rx}px, ${ry}px)`;
        audioManager.adelanto();
      }
    });

    tarjeta.addEventListener('click', (e) => {
      if (modoFrustrante && escapes < 4) {
        e.stopPropagation();
        escapes += 1;
        const rx = (Math.random() - 0.5) * 180;
        const ry = (Math.random() - 0.5) * 85;
        btnJugar.style.transform = `translate(${rx}px, ${ry}px)`;
        if (cardsGrid) {
          const lista = Array.from(cardsGrid.children);
          lista.sort(() => Math.random() - 0.5).forEach(el => cardsGrid.appendChild(el));
        }
        audioManager.colision();
        return;
      }
      escapes = 0;
      btnJugar.style.transform = 'translate(0px, 0px)';
      const nombreJuego = tarjeta.getAttribute('data-juego');
      cargarJuego(nombreJuego);
    });
  });

  // Botón Salir también huye en modo frustrante
  btnHome.addEventListener('mouseenter', () => {
    if (!modoFrustrante || escapesBtnHome >= 4) return;
    escapesBtnHome += 1;
    btnHome.style.transform = `translate(${(Math.random() - 0.5) * 120}px, ${(Math.random() - 0.5) * 40}px)`;
    audioManager.adelanto();
  });

  // =========================================================================
  // GESTOR DE AUDIO SINTÉTICO
  // =========================================================================
  const audioManager = (() => {
    let ctx = null;
    let habilitado = true;

    function asegurarContexto() {
      if (!habilitado) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function tono(frecuencia, duracion, tipo = 'sine', volumen = 0.08, delay = 0) {
      const audioCtx = asegurarContexto();
      if (!audioCtx) return;

      const start = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = modoFrustrante ? 'sawtooth' : tipo;
      osc.frequency.setValueAtTime(modoFrustrante ? frecuencia * 0.72 : frecuencia, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volumen, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duracion);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(start);
      osc.stop(start + duracion + 0.02);
    }

    return {
      setHabilitado(val) {
        habilitado = val;
        if (habilitado) asegurarContexto();
      },
      estaHabilitado() {
        return habilitado;
      },
      adelanto() {
        tono(660, 0.08, 'sine', 0.06, 0);
      },
      vuelta() {
        tono(587.33, 0.1, 'triangle', 0.09, 0);
        tono(783.99, 0.12, 'triangle', 0.09, 0.09);
        tono(1046.5, 0.18, 'sine', 0.1, 0.18);
      },
      colision() {
        tono(165, 0.2, 'sawtooth', 0.11, 0);
        tono(110, 0.25, 'square', 0.08, 0.05);
      },
      victoria() {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          tono(freq, 0.18, 'triangle', 0.1, i * 0.11);
        });
      },
      screamer() {
        tono(960, 0.35, 'sawtooth', 0.16, 0);
        tono(1420, 0.35, 'square', 0.14, 0.03);
        tono(520, 0.4, 'sawtooth', 0.15, 0.08);
      }
    };
  })();

  btnSonido.addEventListener('click', () => {
    if (modoFrustrante && Math.random() < 0.8) {
      audioManager.colision();
      btnSonido.textContent = '🔊 ERROR: No se puede silenciar';
      return;
    }
    const nuevoEstado = !audioManager.estaHabilitado();
    audioManager.setHabilitado(nuevoEstado);
    btnSonido.textContent = nuevoEstado ? '🔊 Sonido: ON' : '🔇 Sonido: OFF';
  });

  // =========================================================================
  // LÓGICA DE SCREAMER ALEATORIO EN MODO FRUSTRANTE
  // =========================================================================
  function mostrarScreamerAleatorio(forzar = false) {
    if (!modoFrustrante || (!juegoActualNombre && !forzar) || SCREAMER_IMAGENES.length === 0) return;

    const ruta = SCREAMER_IMAGENES[Math.floor(Math.random() * SCREAMER_IMAGENES.length)];
    screamerImg.src = ruta;
    screamerOverlay.classList.remove('hidden');
    audioManager.screamer();

    clearTimeout(timeoutOcultarScreamer);
    timeoutOcultarScreamer = setTimeout(() => {
      screamerOverlay.classList.add('hidden');
    }, 1200);
  }

  function programarScreamer() {
    clearTimeout(timerScreamer);
    if (!modoFrustrante || !juegoActualNombre || SCREAMER_IMAGENES.length === 0) return;

    const esperaMs = (6 + Math.random() * 8) * 1000;
    timerScreamer = setTimeout(() => {
      mostrarScreamerAleatorio();
      programarScreamer();
    }, esperaMs);
  }

  function detenerScreamer() {
    clearTimeout(timerScreamer);
    clearTimeout(timeoutOcultarScreamer);
    timerScreamer = null;
    timeoutOcultarScreamer = null;
    screamerOverlay.classList.add('hidden');
  }

  let cleanupJuegoActual = null;

  function limpiarJuegoActual() {
    if (typeof cleanupJuegoActual === 'function') {
      cleanupJuegoActual();
      cleanupJuegoActual = null;
    }
  }

  // =========================================================================
  // CONFIGURACIONES DE CADA JUEGO (CON MODO FÁCIL Y MODO FRUSTRANTE)
  // =========================================================================
  const juegos = {
    // -------------------------------------------------------------------------
    // 1. ROMPECABEZAS
    // -------------------------------------------------------------------------
    rompecabezas: {
      titulo: '🧩 Rompecabezas',
      instrucciones: 'Elegí una imagen o subí la tuya, tocá dos piezas para intercambiarlas y armá el cuadro completo.',
      instruccionesFrustrante: 'Sin imagen guía, el tablero gira, cada 3 movimientos se intercambian piezas solas y aparecen carteles molestos.',
      inicializar: () => {
        areaJuego.innerHTML = `
          <div style="display: flex; flex-direction: column; align-items: center; gap: 1.25rem; width: 100%; max-width: 680px; margin: 0 auto;">
            
            <div id="subir-container" style="background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(168, 85, 247, 0.35); border-radius: 18px; padding: 1.5rem; width: 100%; box-shadow: 0 16px 36px rgba(0,0,0,0.4); display: flex; flex-direction: column; align-items: center; gap: 1.1rem;">
              <div style="font-size: 0.95rem; color: #cbd5e1; font-weight: 700;">Elegí una lámina o cargá una foto propia</div>

              <div id="opciones-imagenes" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.85rem; width: 100%;">
                <button type="button" class="btn-preset-puzzle" data-preset="galaxia" style="background: linear-gradient(145deg, rgba(46, 16, 101, 0.85), rgba(15, 23, 42, 0.95)); border: 1px solid rgba(168, 85, 247, 0.55); border-radius: 14px; padding: 1rem 0.6rem; color: #f8fafc; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 0.45rem; font-weight: 800;">
                  <span style="font-size: 2rem;">🌌</span>
                  <span style="font-size: 0.88rem;">Galaxia Neón</span>
                </button>
                <button type="button" class="btn-preset-puzzle" data-preset="cancha" style="background: linear-gradient(145deg, rgba(6, 78, 59, 0.85), rgba(15, 23, 42, 0.95)); border: 1px solid rgba(16, 185, 129, 0.55); border-radius: 14px; padding: 1rem 0.6rem; color: #f8fafc; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 0.45rem; font-weight: 800;">
                  <span style="font-size: 2rem;">⚽</span>
                  <span style="font-size: 0.88rem;">Cancha Retro</span>
                </button>
                <button type="button" class="btn-preset-puzzle" data-preset="terror" style="background: linear-gradient(145deg, rgba(127, 29, 29, 0.75), rgba(15, 23, 42, 0.95)); border: 1px solid rgba(239, 68, 68, 0.55); border-radius: 14px; padding: 1rem 0.6rem; color: #f8fafc; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 0.45rem; font-weight: 800;">
                  <span style="font-size: 2rem;">👻</span>
                  <span style="font-size: 0.88rem;">Noche de Terror</span>
                </button>
              </div>

              <label for="input-imagen" class="btn-primary" style="display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; cursor: pointer; padding: 0.75rem 1.4rem; border-radius: 12px; font-weight: 800; width: 100%; max-width: 280px;">
                📂 Sube tu imagen
              </label>
              <input type="file" id="input-imagen" accept="image/*" style="display: none;">
            </div>

            <div id="juego-contenido" style="display: none; flex-direction: column; align-items: center; gap: 1rem; width: 100%; position: relative;">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(148, 163, 184, 0.25); border-radius: 14px; padding: 0.65rem 1.1rem; width: 100%; max-width: 540px;">
                <div style="font-size: 0.9rem; color: #94a3b8; font-weight: 700;">
                  Movimientos: <span id="puzzle-movs" style="color: #38bdf8; font-weight: 900;">0</span>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                  <button type="button" id="btn-puzzle-mezclar" class="btn-secondary" style="padding: 0.4rem 0.75rem; font-size: 0.82rem;">🔀 Mezclar</button>
                  <button type="button" id="btn-puzzle-cambiar" class="btn-secondary" style="padding: 0.4rem 0.75rem; font-size: 0.82rem;">🖼️ Cambiar foto</button>
                </div>
              </div>

              <div style="display: flex; flex-direction: row; gap: 2rem; align-items: center; justify-content: center; flex-wrap: wrap; position: relative;">
                <div id="caja-modelo-guia" style="display: ${modoFrustrante ? 'none' : 'flex'}; flex-direction: column; align-items: center; gap: 0.5rem; background: rgba(15, 23, 42, 0.75); padding: 0.85rem; border-radius: 14px; border: 1px solid rgba(168, 85, 247, 0.35);">
                  <span style="font-size: 0.8rem; color: #c084fc; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;">Modelo Guía</span>
                  <div id="imagen-referencia" style="width: 145px; height: 145px; background-size: cover; background-position: center; border: 2px solid #a855f7; border-radius: 10px;"></div>
                </div>

                <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem; position: relative;">
                  <div id="tablero-puzzle" style="display: grid; grid-template-columns: repeat(6, 50px); grid-template-rows: repeat(6, 50px); gap: 0; background: #090d16; padding: 14px; border: 2px solid rgba(6, 182, 212, 0.45); border-radius: 16px;"></div>
                  <div id="tapa-frustrante-puzzle" style="display: none; position: absolute; inset: 0; background: #ff00ff; border: 5px dashed #ffff00; color: #000; font-weight: 900; font-size: 1.2rem; align-items: center; justify-content: center; z-index: 30; padding: 1rem;">
                    📢 ¡PUBLICIDAD MOLESTA! Esperá un segundo...
                  </div>
                </div>
              </div>
            </div>

            <div id="mensaje-victoria" style="font-weight: 900; color: #22c55e; font-size: 1.15rem; min-height: 1.5rem;"></div>
          </div>
        `;

        const inputImagen = document.getElementById('input-imagen');
        const tablero = document.getElementById('tablero-puzzle');
        const subirContainer = document.getElementById('subir-container');
        const juegoContenido = document.getElementById('juego-contenido');
        const imagenReferencia = document.getElementById('imagen-referencia');
        const mensajeVictoria = document.getElementById('mensaje-victoria');
        const movsEl = document.getElementById('puzzle-movs');
        const btnMezclar = document.getElementById('btn-puzzle-mezclar');
        const btnCambiar = document.getElementById('btn-puzzle-cambiar');
        const botonesPreset = document.querySelectorAll('.btn-preset-puzzle');
        const tapaPuzzle = document.getElementById('tapa-frustrante-puzzle');

        let urlActual = '';
        let timerTapa = null;

        function generarImagenPredisenada(tipo) {
          const c = document.createElement('canvas');
          c.width = 300;
          c.height = 300;
          const ctx = c.getContext('2d');

          if (tipo === 'galaxia') {
            const bg = ctx.createLinearGradient(0, 0, 300, 300);
            bg.addColorStop(0, '#090d16');
            bg.addColorStop(0.5, '#2e1065');
            bg.addColorStop(1, '#083344');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, 300, 300);
            ctx.save();
            ctx.translate(150, 155);
            ctx.rotate(-0.35);
            ctx.strokeStyle = '#06b6d4';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.ellipse(0, 0, 92, 24, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#9333ea';
            ctx.beginPath();
            ctx.arc(0, 0, 50, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (tipo === 'cancha') {
            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, 0, 300, 300);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4;
            ctx.strokeRect(20, 20, 260, 260);
            ctx.beginPath();
            ctx.moveTo(20, 150);
            ctx.lineTo(280, 150);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(150, 150, 42, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            ctx.fillStyle = '#090d16';
            ctx.fillRect(0, 0, 300, 300);
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(225, 72, 34, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.arc(150, 145, 42, Math.PI, 0);
            ctx.lineTo(192, 210);
            ctx.lineTo(108, 210);
            ctx.closePath();
            ctx.fill();
          }
          return c.toDataURL('image/png');
        }

        function activarConImagen(imgUrl) {
          urlActual = imgUrl;
          subirContainer.style.display = 'none';
          juegoContenido.style.display = 'flex';
          mensajeVictoria.textContent = '';
          imagenReferencia.style.backgroundImage = `url(${imgUrl})`;
          iniciarRompecabezas(imgUrl);
        }

        inputImagen.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (event) => activarConImagen(event.target.result);
          reader.readAsDataURL(file);
        });

        botonesPreset.forEach(btn => {
          btn.addEventListener('click', () => {
            activarConImagen(generarImagenPredisenada(btn.getAttribute('data-preset')));
          });
        });

        btnMezclar.addEventListener('click', () => {
          if (modoFrustrante && Math.random() < 0.5) {
            audioManager.colision();
            mensajeVictoria.style.color = '#ef4444';
            mensajeVictoria.textContent = '😈 El botón Mezclar está de paro.';
            return;
          }
          if (urlActual) {
            mensajeVictoria.textContent = '';
            iniciarRompecabezas(urlActual);
          }
        });

        btnCambiar.addEventListener('click', () => {
          juegoContenido.style.display = 'none';
          subirContainer.style.display = 'flex';
          mensajeVictoria.textContent = '';
          inputImagen.value = '';
        });

        function iniciarRompecabezas(url) {
          const filas = 6;
          const cols = 6;
          const tam = 50;
          const pad = 15;
          let movimientos = 0;
          movsEl.textContent = '0';

          const bordesH = Array.from({ length: filas + 1 }, (_, r) =>
            Array.from({ length: cols }, () => (r === 0 || r === filas) ? 0 : (Math.random() > 0.5 ? 1 : -1))
          );
          const bordesV = Array.from({ length: filas }, () =>
            Array.from({ length: cols + 1 }, (_, c) => (c === 0 || c === cols) ? 0 : (Math.random() > 0.5 ? 1 : -1))
          );

          function crearRutaPieza(r, c) {
            const top = -bordesH[r][c];
            const right = bordesV[r][c + 1];
            const bottom = bordesH[r + 1][c];
            const left = -bordesV[r][c];
            const x0 = pad, y0 = pad, s = tam;
            let d = `M ${x0} ${y0} `;
            d += top === 0 ? `L ${x0 + s} ${y0} ` : `L ${x0 + s * 0.35} ${y0} C ${x0 + s * 0.32} ${y0 - top * 8}, ${x0 + s * 0.68} ${y0 - top * 8}, ${x0 + s * 0.65} ${y0} L ${x0 + s} ${y0} `;
            d += right === 0 ? `L ${x0 + s} ${y0 + s} ` : `L ${x0 + s} ${y0 + s * 0.35} C ${x0 + s + right * 8} ${y0 + s * 0.32}, ${x0 + s + right * 8} ${y0 + s * 0.68}, ${x0 + s} ${y0 + s * 0.65} L ${x0 + s} ${y0 + s} `;
            d += bottom === 0 ? `L ${x0} ${y0 + s} ` : `L ${x0 + s * 0.65} ${y0 + s} C ${x0 + s * 0.68} ${y0 + s + bottom * 8}, ${x0 + s * 0.32} ${y0 + s + bottom * 8}, ${x0 + s * 0.35} ${y0 + s} L ${x0} ${y0 + s} `;
            d += left === 0 ? `Z` : `L ${x0} ${y0 + s * 0.65} C ${x0 - left * 8} ${y0 + s * 0.68}, ${x0 - left * 8} ${y0 + s * 0.32}, ${x0} ${y0 + s * 0.35} Z`;
            return d;
          }

          let piezas = Array.from({ length: 36 }, (_, i) => i);
          let piezasMezcladas = [...piezas].sort(() => Math.random() - 0.5);
          let piezaSeleccionada = null;

          function renderizar() {
            tablero.innerHTML = '';
            tablero.style.transform = modoFrustrante ? `rotate(${(Math.random() - 0.5) * 9}deg)` : 'none';

            piezasMezcladas.forEach((piezaIndex, indexActual) => {
              const rOrig = Math.floor(piezaIndex / cols);
              const cOrig = piezaIndex % cols;
              const ruta = crearRutaPieza(rOrig, cOrig);
              const clipId = `clip-pieza-${piezaIndex}`;

              const celda = document.createElement('div');
              celda.style.width = `${tam}px`;
              celda.style.height = `${tam}px`;
              celda.style.position = 'relative';
              celda.style.overflow = 'visible';
              celda.style.zIndex = piezaSeleccionada === indexActual ? '20' : '1';

              const svgNS = 'http://www.w3.org/2000/svg';
              const svg = document.createElementNS(svgNS, 'svg');
              svg.setAttribute('width', tam + pad * 2);
              svg.setAttribute('height', tam + pad * 2);
              svg.style.position = 'absolute';
              svg.style.top = `-${pad}px`;
              svg.style.left = `-${pad}px`;
              svg.style.pointerEvents = 'none';

              const defs = document.createElementNS(svgNS, 'defs');
              const clipPath = document.createElementNS(svgNS, 'clipPath');
              clipPath.setAttribute('id', clipId);
              const clipShape = document.createElementNS(svgNS, 'path');
              clipShape.setAttribute('d', ruta);
              clipPath.appendChild(clipShape);
              defs.appendChild(clipPath);
              svg.appendChild(defs);

              const img = document.createElementNS(svgNS, 'image');
              img.setAttribute('href', url);
              img.setAttribute('width', '300');
              img.setAttribute('height', '300');
              img.setAttribute('x', pad - cOrig * tam);
              img.setAttribute('y', pad - rOrig * tam);
              img.setAttribute('preserveAspectRatio', 'none');
              img.setAttribute('clip-path', `url(#${clipId})`);
              svg.appendChild(img);

              const borde = document.createElementNS(svgNS, 'path');
              borde.setAttribute('d', ruta);
              borde.setAttribute('fill', 'transparent');
              borde.setAttribute('stroke', piezaSeleccionada === indexActual ? '#06b6d4' : 'rgba(255, 255, 255, 0.45)');
              borde.setAttribute('stroke-width', piezaSeleccionada === indexActual ? '2.5' : '1');
              borde.style.pointerEvents = 'auto';
              borde.style.cursor = 'pointer';

              borde.addEventListener('click', () => {
                if (piezaSeleccionada === null) {
                  piezaSeleccionada = indexActual;
                  audioManager.adelanto();
                  renderizar();
                } else {
                  if (piezaSeleccionada !== indexActual) {
                    let temp = piezasMezcladas[piezaSeleccionada];
                    piezasMezcladas[piezaSeleccionada] = piezasMezcladas[indexActual];
                    piezasMezcladas[indexActual] = temp;
                    movimientos += 1;
                    movsEl.textContent = String(movimientos);
                    audioManager.adelanto();

                    if (modoFrustrante && movimientos % 3 === 0) {
                      const a = Math.floor(Math.random() * 36);
                      const b = Math.floor(Math.random() * 36);
                      [piezasMezcladas[a], piezasMezcladas[b]] = [piezasMezcladas[b], piezasMezcladas[a]];
                      mensajeVictoria.style.color = '#ef4444';
                      mensajeVictoria.textContent = '😈 ¡Ups! Dos piezas se cambiaron de lugar solas.';
                      audioManager.colision();
                    }

                    if (modoFrustrante && movimientos % 4 === 0 && tapaPuzzle) {
                      tapaPuzzle.style.display = 'flex';
                      clearTimeout(timerTapa);
                      timerTapa = setTimeout(() => {
                        tapaPuzzle.style.display = 'none';
                      }, 1200);
                    }
                  }
                  piezaSeleccionada = null;
                  renderizar();
                  verificarGanador();
                }
              });

              svg.appendChild(borde);
              celda.appendChild(svg);
              tablero.appendChild(celda);
            });
          }

          function verificarGanador() {
            const ganado = piezasMezcladas.every((val, idx) => val === piezas[idx]);
            if (ganado) {
              audioManager.victoria();
              mensajeVictoria.style.color = '#22c55e';
              mensajeVictoria.textContent = `🎉 ¡Completaste el rompecabezas en ${movimientos} movimientos!`;
            }
          }

          renderizar();
        }

        cleanupJuegoActual = () => {
          clearTimeout(timerTapa);
        };
      }
    },

    // -------------------------------------------------------------------------
    // 2. BÁSQUET
    // -------------------------------------------------------------------------
    carrera: {
      titulo: '🏀 Basketball',
      instrucciones: 'Deslizá (swipe) desde la pelota hacia el aro para lanzar. Embocá la mayor cantidad de puntos en 60 segundos.',
      instruccionesFrustrante: 'Controles horizontales INVERTIDOS, viento fuerte aleatorio, aro chico que sube/baja y sin pausa.',
      inicializar: () => {
        const TIEMPO_PARTIDA = modoFrustrante ? 35 : 60;
        const W = 420;
        const H = 560;

        areaJuego.innerHTML = `
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.75rem; width: 100%;">
            <div style="position: relative; width: 100%; max-width: ${W}px; border-radius: 18px; overflow: hidden; box-shadow: 0 18px 40px rgba(0,0,0,0.55); border: 3px solid #334155; background: #1a2234;">
              <canvas id="canvas-plato-basket" width="${W}" height="${H}" style="display: block; width: 100%; height: auto; touch-action: none; cursor: grab;"></canvas>
              <div id="plato-overlay" class="race-overlay hidden" style="background: rgba(15, 23, 42, 0.88); backdrop-filter: blur(6px);">
                <div id="plato-overlay-body" style="display: flex; flex-direction: column; align-items: center; gap: 0.85rem; padding: 1.25rem; max-width: 310px; text-align: center;"></div>
              </div>
            </div>
            <div style="display: flex; gap: 0.65rem; flex-wrap: wrap; justify-content: center;">
              <button type="button" id="btn-pausa-plato" class="btn-secondary">⏸️ Pausa (P)</button>
              <button type="button" id="btn-reiniciar-plato" class="btn-secondary">🔄 Reiniciar</button>
            </div>
          </div>
        `;

        const canvas = document.getElementById('canvas-plato-basket');
        const ctx = canvas.getContext('2d');
        const overlay = document.getElementById('plato-overlay');
        const overlayBody = document.getElementById('plato-overlay-body');
        const btnPausa = document.getElementById('btn-pausa-plato');
        const btnReiniciar = document.getElementById('btn-reiniciar-plato');

        let puntos = 0;
        let mejorMarca = 0;
        let racha = 0;
        let tiempoRestante = TIEMPO_PARTIDA;
        let fase = 'jugando';
        let vientoX = 0;
        let faseOndaAro = 0;

        const aro = {
          x: W / 2,
          y: 205,
          radioX: modoFrustrante ? 30 : 44,
          radioY: 11,
          dir: 1,
          vel: modoFrustrante ? 195 : 0,
          redAnim: 0
        };

        const pelota = {
          x: W / 2,
          y: H - 92,
          vx: 0,
          vy: 0,
          z: 1,
          vz: 0,
          rot: 0,
          enVuelo: false,
          yaAnoto: false,
          tocoAro: false,
          tiempoVuelo: 0
        };

        let popups = [];
        let arrastrando = false;
        let inicioSwipe = null;
        let actualSwipe = null;
        let animId = null;
        let ultimoTs = null;

        function agregarPopup(texto, x, y, color = '#fbbf24') {
          popups.push({ texto, x, y, color, vida: 1.0 });
        }

        function mostrarOverlay(html) {
          overlayBody.innerHTML = html;
          overlay.classList.remove('hidden');
        }

        function ocultarOverlay() {
          overlay.classList.add('hidden');
        }

        function prepararSiguienteTiro() {
          let nuevaX = W / 2;
          if (puntos >= 6 || modoFrustrante) {
            const offsets = [-135, -80, 0, 80, 135];
            nuevaX = W / 2 + offsets[Math.floor(Math.random() * offsets.length)];
          }
          if (modoFrustrante) {
            vientoX = (Math.random() - 0.5) * 520;
          } else {
            vientoX = 0;
          }
          pelota.x = nuevaX;
          pelota.y = H - 92;
          pelota.vx = 0;
          pelota.vy = 0;
          pelota.z = 1;
          pelota.vz = 0;
          pelota.enVuelo = false;
          pelota.yaAnoto = false;
          pelota.tocoAro = false;
          pelota.tiempoVuelo = 0;
          arrastrando = false;
          inicioSwipe = null;
          actualSwipe = null;
        }

        function calcularVelocidadLanzamiento(dx, dy) {
          if (dy > -25) return null;
          const distSwipe = Math.min(260, Math.hypot(dx, dy));
          const factorFuerza = Math.max(0.75, Math.min(1.32, distSwipe / 145));
          const direccionInvertida = modoFrustrante ? -1 : 1;
          const ratioX = (dx * direccionInvertida) / Math.max(80, Math.abs(dy));

          return {
            vx: ratioX * 260,
            vy: -690 * factorFuerza,
            vz: -0.52 * factorFuerza
          };
        }

        function lanzarPorSwipe(dx, dy) {
          if (fase !== 'jugando' || pelota.enVuelo) return;
          const vel = calcularVelocidadLanzamiento(dx, dy);
          if (!vel) return;

          pelota.vx = vel.vx;
          pelota.vy = vel.vy;
          pelota.vz = vel.vz;
          pelota.enVuelo = true;
          pelota.yaAnoto = false;
          pelota.tocoAro = false;
          pelota.tiempoVuelo = 0;

          audioManager.adelanto();
        }

        function finalizarPartida() {
          fase = 'fin';
          arrastrando = false;
          if (puntos > mejorMarca) mejorMarca = puntos;
          audioManager.victoria();

          mostrarOverlay(`
            <div style="font-size: 2.4rem;">🏀</div>
            <h3 style="font-size: 1.55rem; color: #fbbf24; margin: 0;">¡TIEMPO CUMPLIDO!</h3>
            <div style="background: rgba(30, 41, 59, 0.9); border: 1px solid rgba(251, 191, 36, 0.35); border-radius: 12px; padding: 0.85rem 1.2rem; width: 100%;">
              <div style="font-size: 0.85rem; color: #94a3b8; text-transform: uppercase;">Puntaje Final</div>
              <div style="font-size: 2.2rem; font-weight: 900; color: #38bdf8;">${puntos} pts</div>
            </div>
            <button type="button" id="btn-plato-otra-vez" class="btn-primary" style="width: 100%;">🔄 Jugar de nuevo</button>
          `);
          document.getElementById('btn-plato-otra-vez')?.addEventListener('click', reiniciarPartida);
        }

        function reiniciarPartida() {
          puntos = 0;
          racha = 0;
          tiempoRestante = TIEMPO_PARTIDA;
          aro.x = W / 2;
          aro.y = 205;
          aro.dir = 1;
          aro.vel = modoFrustrante ? 195 : 0;
          aro.redAnim = 0;
          popups = [];
          fase = 'jugando';
          btnPausa.textContent = '⏸️ Pausa (P)';
          ocultarOverlay();
          prepararSiguienteTiro();
        }

        function alternarPausa() {
          if (modoFrustrante) {
            audioManager.colision();
            agregarPopup('😈 ¡SIN PAUSA!', W / 2, H / 2, '#ef4444');
            return;
          }
          if (fase === 'jugando') {
            fase = 'pausa';
            arrastrando = false;
            btnPausa.textContent = '▶️ Seguir (P)';
            mostrarOverlay(`
              <h3 style="font-size: 1.55rem; color: #fbbf24; margin: 0;">⏸️ PAUSA</h3>
              <button type="button" id="btn-plato-reanudar" class="btn-primary" style="width: 100%;">▶️ Continuar</button>
            `);
            document.getElementById('btn-plato-reanudar')?.addEventListener('click', alternarPausa);
          } else if (fase === 'pausa') {
            fase = 'jugando';
            btnPausa.textContent = '⏸️ Pausa (P)';
            ocultarOverlay();
            ultimoTs = performance.now();
          }
        }

        function actualizar(dt) {
          if (fase !== 'jugando') return;

          tiempoRestante -= dt;
          if (tiempoRestante <= 0) {
            tiempoRestante = 0;
            finalizarPartida();
            return;
          }

          if (puntos >= 12 || modoFrustrante) {
            aro.vel = modoFrustrante ? 205 : Math.min(130, 55 + (puntos - 12) * 3);
            aro.x += aro.dir * aro.vel * dt;
            if (aro.x > W - 85) {
              aro.x = W - 85;
              aro.dir = -1;
            } else if (aro.x < 85) {
              aro.x = 85;
              aro.dir = 1;
            }
            if (modoFrustrante) {
              faseOndaAro += dt * 4.2;
              aro.y = 205 + Math.sin(faseOndaAro) * 28;
            }
          }

          if (aro.redAnim > 0) aro.redAnim = Math.max(0, aro.redAnim - dt * 2.8);

          popups.forEach(p => {
            p.y -= 36 * dt;
            p.vida -= dt * 1.15;
          });
          popups = popups.filter(p => p.vida > 0);

          if (!pelota.enVuelo) return;

          pelota.tiempoVuelo += dt;
          const prevY = pelota.y;

          pelota.vx += vientoX * dt;
          pelota.vy += 980 * dt;
          pelota.x += pelota.vx * dt;
          pelota.y += pelota.vy * dt;
          pelota.z = Math.max(0.55, pelota.z + pelota.vz * dt);
          pelota.rot += (pelota.vx * 0.012 + 4.5) * dt;

          const enAlturaAro = Math.abs(pelota.y - aro.y) < 15 && pelota.z <= 0.72;
          if (enAlturaAro && !pelota.yaAnoto) {
            const bordeIzqX = aro.x - aro.radioX;
            const bordeDerX = aro.x + aro.radioX;

            if (Math.abs(pelota.x - bordeIzqX) < 13) {
              pelota.tocoAro = true;
              pelota.vx = Math.abs(pelota.vx) * 0.55 + 45;
              pelota.vy = -Math.abs(pelota.vy) * 0.48;
              pelota.x = bordeIzqX + 14;
              audioManager.adelanto();
            } else if (Math.abs(pelota.x - bordeDerX) < 13) {
              pelota.tocoAro = true;
              pelota.vx = -Math.abs(pelota.vx) * 0.55 - 45;
              pelota.vy = -Math.abs(pelota.vy) * 0.48;
              pelota.x = bordeDerX - 14;
              audioManager.adelanto();
            }
          }

          const cruzoAroBajando = prevY < aro.y && pelota.y >= aro.y && pelota.vy > 0;
          const dentroDelAro = Math.abs(pelota.x - aro.x) < aro.radioX - 8;

          if (cruzoAroBajando && dentroDelAro && !pelota.yaAnoto && pelota.z <= 0.76) {
            pelota.yaAnoto = true;
            pelota.vx *= 0.25;
            aro.redAnim = 1;
            racha += 1;
            const esSwish = !pelota.tocoAro;
            const suma = esSwish ? 3 : 2;
            puntos += suma;
            if (puntos > mejorMarca) mejorMarca = puntos;
            audioManager.vuelta();
            agregarPopup(esSwish ? `🔥 SWISH! +${suma}` : `🏀 +${suma}`, aro.x, aro.y - 25, '#fbbf24');
          }

          if (pelota.y > H + 40 || pelota.tiempoVuelo > 1.75) {
            if (!pelota.yaAnoto) racha = 0;
            prepararSiguienteTiro();
          }
        }

        function dibujar() {
          ctx.fillStyle = modoFrustrante ? '#4c1d95' : '#1e293b';
          ctx.fillRect(0, 0, W, 345);
          ctx.fillStyle = modoFrustrante ? '#be123c' : '#b45309';
          ctx.fillRect(0, 335, W, H - 335);

          const reboteRed = Math.sin(aro.redAnim * Math.PI) * 9;
          ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
          ctx.fillRect(aro.x - 83, aro.y - 84, 166, 108);
          ctx.strokeStyle = '#ea580c';
          ctx.lineWidth = 3.5;
          ctx.strokeRect(aro.x - 32, aro.y - 46, 64, 42);

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
          ctx.lineWidth = 1.6;
          const pasosRed = 6;
          for (let i = 0; i <= pasosRed; i++) {
            const t = i / pasosRed;
            const topX = aro.x - aro.radioX + t * (aro.radioX * 2);
            const botX = aro.x - (aro.radioX * 0.65) + t * (aro.radioX * 1.3);
            ctx.beginPath();
            ctx.moveTo(topX, aro.y);
            ctx.lineTo(botX, aro.y + 44 + reboteRed);
            ctx.stroke();
          }

          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.ellipse(aro.x, aro.y, aro.radioX, aro.radioY, 0, 0, Math.PI * 2);
          ctx.stroke();

          if (arrastrando && inicioSwipe && actualSwipe && !pelota.enVuelo && !modoFrustrante) {
            const vel = calcularVelocidadLanzamiento(actualSwipe.x - inicioSwipe.x, actualSwipe.y - inicioSwipe.y);
            if (vel) {
              for (let step = 1; step <= 7; step++) {
                const tSim = step * 0.075;
                const px = pelota.x + vel.vx * tSim;
                const py = pelota.y + vel.vy * tSim + 0.5 * 980 * tSim * tSim;
                ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
                ctx.beginPath();
                ctx.arc(px, py, Math.max(2.5, 6.5 - step * 0.5), 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }

          const r = 34 * pelota.z;
          ctx.save();
          ctx.translate(pelota.x, pelota.y);
          ctx.rotate(pelota.rot);
          ctx.fillStyle = '#ea580c';
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
          ctx.fillRect(18, 14, W - 36, 56);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#38bdf8';
          ctx.font = '900 20px sans-serif';
          ctx.fillText(`PTS: ${puntos}`, 85, 48);
          ctx.fillStyle = '#fbbf24';
          ctx.fillText(`${Math.ceil(tiempoRestante)}s`, W / 2, 48);
          ctx.fillStyle = '#f87171';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText(modoFrustrante ? `VIENTO: ${Math.round(vientoX)}` : `RÉCORD: ${mejorMarca}`, W - 85, 46);

          popups.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.font = '900 20px sans-serif';
            ctx.fillText(p.texto, p.x, p.y);
          });
        }

        function loop(ts) {
          if (!ultimoTs) ultimoTs = ts;
          const dt = Math.min(0.05, (ts - ultimoTs) / 1000);
          ultimoTs = ts;
          actualizar(dt);
          dibujar();
          animId = requestAnimationFrame(loop);
        }

        function getPos(e) {
          const rect = canvas.getBoundingClientRect();
          return {
            x: (e.clientX - rect.left) * (W / rect.width),
            y: (e.clientY - rect.top) * (H / rect.height)
          };
        }

        const onPointerDown = (e) => {
          if (fase !== 'jugando' || pelota.enVuelo) return;
          arrastrando = true;
          inicioSwipe = getPos(e);
          actualSwipe = inicioSwipe;
        };
        const onPointerMove = (e) => {
          if (arrastrando) actualSwipe = getPos(e);
        };
        const onPointerUp = (e) => {
          if (!arrastrando) return;
          if (e) actualSwipe = getPos(e);
          if (inicioSwipe && actualSwipe) {
            lanzarPorSwipe(actualSwipe.x - inicioSwipe.x, actualSwipe.y - inicioSwipe.y);
          }
          arrastrando = false;
        };

        btnPausa.addEventListener('click', alternarPausa);
        btnReiniciar.addEventListener('click', reiniciarPartida);
        canvas.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);

        reiniciarPartida();
        animId = requestAnimationFrame(loop);

        cleanupJuegoActual = () => {
          if (animId) cancelAnimationFrame(animId);
          canvas.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
        };
      }
    },

    // -------------------------------------------------------------------------
    // 3. PREGUNTADOS
    // -------------------------------------------------------------------------
    preguntados: {
      titulo: '🎯 Preguntados',
      instrucciones: 'Respondé las preguntas de distintas categorías y sumá el mayor puntaje posible.',
      instruccionesFrustrante: '¡Tenés 5 segundos por pregunta, las opciones cambian de orden solas, huyen y errar resta puntos!',
      inicializar: () => {
        areaJuego.innerHTML = `
          <div style="background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(168, 85, 247, 0.38); border-radius: 20px; padding: 1.5rem; width: 100%; max-width: 540px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.15rem;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap;">
              <span id="categoria-badge" style="background: #a855f7; color: #ffffff; padding: 0.35rem 0.85rem; border-radius: 999px; font-size: 0.85rem; font-weight: 800;">Categoría</span>
              <span id="progreso-preguntas" style="font-size: 0.85rem; color: #94a3b8; font-weight: 700;">Pregunta 1 / 12</span>
              <span id="puntaje-preguntas" style="background: rgba(6, 182, 212, 0.15); color: #38bdf8; padding: 0.3rem 0.75rem; border-radius: 999px; font-size: 0.88rem; font-weight: 900;">0 pts</span>
            </div>
            <div id="timer-frustrante-trivia" style="display: ${modoFrustrante ? 'block' : 'none'}; font-weight: 900; color: #ef4444; font-size: 1.1rem;">⏱️ Tiempo: 5s</div>
            <div id="pregunta-texto" style="background: rgba(30, 41, 59, 0.7); border-radius: 14px; padding: 1.2rem; font-size: 1.15rem; font-weight: 800; color: #f8fafc; min-height: 78px; display: flex; align-items: center; justify-content: center;"></div>
            <div id="opciones-container" style="display: flex; flex-direction: column; gap: 0.7rem; width: 100%;"></div>
            <div id="feedback-pregunta" style="font-weight: 800; font-size: 1rem; text-align: center; min-height: 26px;"></div>
            <button id="btn-siguiente" class="btn-primary" style="display: none; width: 100%; padding: 0.85rem;">Siguiente Pregunta ➡️</button>
          </div>
        `;

        const bancoPreguntas = [
          { categoria: 'Geografía 🌍', pregunta: '¿Cuál es el río más largo del mundo?', opciones: ['Nilo', 'Amazonas', 'Misisipi', 'Yangtsé'], correcta: 1 },
          { categoria: 'Geografía 🌍', pregunta: '¿En qué país se encuentra la ciudad de Kioto?', opciones: ['China', 'Corea del Sur', 'Japón', 'Tailandia'], correcta: 2 },
          { categoria: 'Historia 📜', pregunta: '¿En qué año cayó el Imperio Romano de Occidente?', opciones: ['476 d. C.', '1492 d. C.', '332 a. C.', '1054 d. C.'], correcta: 0 },
          { categoria: 'Historia 📜', pregunta: '¿Quién fue el primer presidente constitucional de Argentina?', opciones: ['Bernardino Rivadavia', 'Justo José de Urquiza', 'Bartolomé Mitre', 'Domingo F. Sarmiento'], correcta: 1 },
          { categoria: 'Deportes ⚽', pregunta: '¿Cada cuántos años se celebran los Juegos Olímpicos?', opciones: ['3 años', '4 años', '5 años', '2 años'], correcta: 1 },
          { categoria: 'Deportes ⚽', pregunta: '¿Qué país ganó el Mundial de 1986?', opciones: ['Alemania', 'Brasil', 'Argentina', 'Italia'], correcta: 2 },
          { categoria: 'Arte 📚', pregunta: '¿Quién escribió "Don Quijote de la Mancha"?', opciones: ['Lope de Vega', 'Miguel de Cervantes', 'García Lorca', 'Borges'], correcta: 1 },
          { categoria: 'Arte 📚', pregunta: '¿Quién pintó "La noche estrellada"?', opciones: ['Pablo Picasso', 'Claude Monet', 'Vincent van Gogh', 'Salvador Dalí'], correcta: 2 },
          { categoria: 'Ciencia 🔬', pregunta: '¿Cuál es el planeta más grande del Sistema Solar?', opciones: ['Saturno', 'Júpiter', 'Neptuno', 'Urano'], correcta: 1 },
          { categoria: 'Ciencia 🔬', pregunta: '¿Cuál es el símbolo químico del oro?', opciones: ['Ag', 'Fe', 'Au', 'Or'], correcta: 2 },
          { categoria: 'Entretenimiento 🎮', pregunta: '¿Cómo se llama el hermano de Mario Bros?', opciones: ['Wario', 'Toad', 'Luigi', 'Yoshi'], correcta: 2 },
          { categoria: 'Entretenimiento 🎮', pregunta: '¿En qué año se estrenó la primera película de Toy Story?', opciones: ['1993', '1995', '1998', '2000'], correcta: 1 }
        ];

        let preguntasDisponibles = [...bancoPreguntas];
        let puntaje = 0;
        let respondidas = 0;
        let preguntaActual = null;
        let intervaloCaos = null;
        let tiempoPregunta = 5;

        const categoriaBadge = document.getElementById('categoria-badge');
        const progresoEl = document.getElementById('progreso-preguntas');
        const puntajePreguntas = document.getElementById('puntaje-preguntas');
        const preguntaTexto = document.getElementById('pregunta-texto');
        const opcionesContainer = document.getElementById('opciones-container');
        const feedbackPregunta = document.getElementById('feedback-pregunta');
        const btnSiguiente = document.getElementById('btn-siguiente');
        const timerEl = document.getElementById('timer-frustrante-trivia');

        function detenerIntervalo() {
          if (intervaloCaos) {
            clearInterval(intervaloCaos);
            intervaloCaos = null;
          }
        }

        function cargarPregunta() {
          detenerIntervalo();
          feedbackPregunta.textContent = '';
          btnSiguiente.style.display = 'none';

          if (preguntasDisponibles.length === 0) {
            preguntaTexto.innerHTML = `🎉 ¡Terminaste! Puntaje: ${puntaje} pts`;
            opcionesContainer.innerHTML = '';
            btnSiguiente.style.display = 'block';
            btnSiguiente.textContent = '🔄 Jugar de nuevo';
            btnSiguiente.onclick = () => {
              preguntasDisponibles = [...bancoPreguntas];
              puntaje = 0;
              respondidas = 0;
              puntajePreguntas.textContent = '0 pts';
              cargarPregunta();
            };
            return;
          }

          respondidas += 1;
          progresoEl.textContent = `Pregunta ${respondidas} / ${bancoPreguntas.length}`;
          const idx = Math.floor(Math.random() * preguntasDisponibles.length);
          preguntaActual = preguntasDisponibles.splice(idx, 1)[0];

          categoriaBadge.textContent = preguntaActual.categoria;
          preguntaTexto.textContent = preguntaActual.pregunta;
          opcionesContainer.innerHTML = '';

          preguntaActual.opciones.forEach((opcion, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = opcion;
            btn.style.padding = modoFrustrante ? '0.35rem 0.5rem' : '0.75rem 1rem';
            btn.style.fontSize = modoFrustrante ? '0.72rem' : '0.98rem';
            btn.style.fontWeight = '700';
            btn.style.borderRadius = '10px';
            btn.style.background = '#1e293b';
            btn.style.color = '#f8fafc';
            btn.style.border = '1px solid #475569';
            btn.style.cursor = 'pointer';

            if (modoFrustrante) {
              btn.addEventListener('mouseenter', () => {
                if (btn.disabled) return;
                btn.style.transform = `translateX(${(Math.random() - 0.5) * 45}px)`;
              });
            }

            btn.addEventListener('click', () => {
              detenerIntervalo();
              const botones = opcionesContainer.querySelectorAll('button');
              botones.forEach(b => {
                b.disabled = true;
                b.style.transform = 'none';
              });

              if (index === preguntaActual.correcta) {
                btn.style.background = '#16a34a';
                feedbackPregunta.textContent = '✅ ¡Correcto! +10 pts';
                feedbackPregunta.style.color = '#22c55e';
                puntaje += 10;
                puntajePreguntas.textContent = `${puntaje} pts`;
                audioManager.vuelta();
              } else {
                btn.style.background = '#dc2626';
                if (modoFrustrante) {
                  puntaje = Math.max(0, puntaje - 15);
                  puntajePreguntas.textContent = `${puntaje} pts`;
                  feedbackPregunta.textContent = '❌ ¡Incorrecto! -15 pts.';
                  mostrarScreamerAleatorio(true);
                } else {
                  feedbackPregunta.textContent = '❌ Incorrecto.';
                }
                feedbackPregunta.style.color = '#ef4444';
                audioManager.colision();
              }
              btnSiguiente.style.display = 'block';
            });

            opcionesContainer.appendChild(btn);
          });

          if (modoFrustrante) {
            tiempoPregunta = 5;
            timerEl.textContent = `⏱️ Tiempo: ${tiempoPregunta}s`;
            intervaloCaos = setInterval(() => {
              tiempoPregunta -= 1;
              timerEl.textContent = `⏱️ Tiempo: ${tiempoPregunta}s`;

              const btns = Array.from(opcionesContainer.children);
              btns.sort(() => Math.random() - 0.5).forEach(b => opcionesContainer.appendChild(b));

              if (tiempoPregunta <= 0) {
                detenerIntervalo();
                opcionesContainer.querySelectorAll('button').forEach(b => b.disabled = true);
                puntaje = Math.max(0, puntaje - 10);
                puntajePreguntas.textContent = `${puntaje} pts`;
                feedbackPregunta.textContent = '⏰ ¡SE ACABÓ EL TIEMPO! -10 pts';
                feedbackPregunta.style.color = '#ef4444';
                audioManager.colision();
                mostrarScreamerAleatorio(true);
                btnSiguiente.style.display = 'block';
              }
            }, 1000);
          }
        }

        btnSiguiente.addEventListener('click', cargarPregunta);
        cargarPregunta();
        cleanupJuegoActual = detenerIntervalo;
      }
    },

    // -------------------------------------------------------------------------
    // 4. MEMORIA
    // -------------------------------------------------------------------------
    memoria: {
      titulo: '🃏 Memoria',
      instrucciones: 'Volteá las cartas y encontrá las 16 parejas iguales (podés subir tus propias fotos).',
      instruccionesFrustrante: '¡Cada vez que fallás una pareja, TODAS las cartas cambian de lugar y te suma movimientos extra!',
      inicializar: () => {
        const FIGURAS_BASE = [
          { id: 'f1', respaldo: '🏀' }, { id: 'f2', respaldo: '🏁' },
          { id: 'f3', respaldo: '⚡' }, { id: 'f4', respaldo: '🏆' },
          { id: 'f5', respaldo: '🧩' }, { id: 'f6', respaldo: '⚽' },
          { id: 'f7', respaldo: '🌌' }, { id: 'f8', respaldo: '🎮' },
          { id: 'f9', respaldo: '🔥' }, { id: 'f10', respaldo: '🚀' },
          { id: 'f11', respaldo: '🛡️' }, { id: 'f12', respaldo: '💎' },
          { id: 'f13', respaldo: '🎯' }, { id: 'f14', respaldo: '🌟' },
          { id: 'f15', respaldo: '🕹️' }, { id: 'f16', respaldo: '👑' }
        ];

        areaJuego.innerHTML = `
          <div style="display: flex; flex-direction: column; align-items: center; gap: 1rem; width: 100%; max-width: 680px; margin: 0 auto;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; background: rgba(15, 23, 42, 0.9); border-radius: 16px; padding: 0.75rem 1.1rem; width: 100%;">
              <div style="font-size: 0.88rem; color: #94a3b8; font-weight: 700;">Parejas: <span id="memoria-parejas" style="color: #38bdf8; font-weight: 900;">0 / 16</span></div>
              <div style="font-size: 0.88rem; color: #94a3b8; font-weight: 700;">Movs: <span id="memoria-movimientos" style="color: #c084fc; font-weight: 900;">0</span></div>
              <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
                <label for="input-fotos-memoria" class="btn-secondary" style="cursor: pointer; display: inline-flex; align-items: center; gap: 0.35rem;">🖼️ Subir fotos</label>
                <input type="file" id="input-fotos-memoria" accept="image/*" multiple style="display: none;">
                <button type="button" id="btn-emojis-memoria" class="btn-secondary">😀 Emojis</button>
                <button type="button" id="btn-reiniciar-memoria" class="btn-secondary">🔄 Reiniciar</button>
              </div>
            </div>
            <div style="background: rgba(9, 13, 22, 0.85); border-radius: 18px; padding: 1rem; width: 100%;">
              <div id="memoria-tablero" class="memory-grid"></div>
            </div>
            <div id="memoria-mensaje" style="font-weight: 800; font-size: 1.05rem; color: #22c55e; min-height: 1.5rem;"></div>
          </div>
        `;

        const tableroEl = document.getElementById('memoria-tablero');
        const parejasEl = document.getElementById('memoria-parejas');
        const movimientosEl = document.getElementById('memoria-movimientos');
        const mensajeEl = document.getElementById('memoria-mensaje');
        const inputFotos = document.getElementById('input-fotos-memoria');
        const btnEmojis = document.getElementById('btn-emojis-memoria');
        const btnReiniciar = document.getElementById('btn-reiniciar-memoria');

        let fotosSubidas = [];
        let primeraCarta = null;
        let bloqueo = false;
        let movimientos = 0;
        let parejasEncontradas = 0;

        function mezclar(array) {
          const copia = [...array];
          for (let i = copia.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copia[i], copia[j]] = [copia[j], copia[i]];
          }
          return copia;
        }

        function obtenerFigurasActivas() {
          if (fotosSubidas.length === 0) return FIGURAS_BASE;
          const personalizadas = fotosSubidas.slice(0, 16).map((dataUrl, idx) => ({
            id: `img-${idx}`,
            imgSrc: dataUrl
          }));
          if (personalizadas.length < 16) {
            return [...personalizadas, ...FIGURAS_BASE.slice(personalizadas.length)];
          }
          return personalizadas;
        }

        function prepararPartida() {
          primeraCarta = null;
          bloqueo = false;
          movimientos = 0;
          parejasEncontradas = 0;
          parejasEl.textContent = '0 / 16';
          movimientosEl.textContent = '0';
          mensajeEl.textContent = '';

          const figuras = obtenerFigurasActivas();
          const mazo = mezclar([...figuras, ...figuras]);
          tableroEl.innerHTML = '';

          mazo.forEach((figura) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'memory-card';

            const inner = document.createElement('div');
            inner.className = 'memory-card-inner';

            const front = document.createElement('div');
            front.className = 'memory-face memory-front';
            front.textContent = modoFrustrante ? '😈' : '?';

            const back = document.createElement('div');
            back.className = 'memory-face memory-back';

            if (figura.imgSrc) {
              const img = document.createElement('img');
              img.src = figura.imgSrc;
              img.alt = 'Carta memoria';
              img.className = 'memory-img';
              back.appendChild(img);
            } else {
              back.textContent = figura.respaldo;
            }

            inner.appendChild(front);
            inner.appendChild(back);
            btn.appendChild(inner);

            const cartaObj = {
              figuraId: figura.id,
              elemento: btn,
              volteada: false,
              encontrada: false
            };

            btn.addEventListener('click', () => manejarClicCarta(cartaObj));
            tableroEl.appendChild(btn);
          });
        }

        function manejarClicCarta(carta) {
          if (bloqueo || carta.volteada || carta.encontrada) return;

          carta.volteada = true;
          carta.elemento.classList.add('flipped');
          audioManager.adelanto();

          if (!primeraCarta) {
            primeraCarta = carta;
            return;
          }

          movimientos += 1;
          movimientosEl.textContent = String(movimientos);

          if (primeraCarta.figuraId === carta.figuraId) {
            primeraCarta.encontrada = true;
            carta.encontrada = true;
            primeraCarta.elemento.classList.add('matched');
            carta.elemento.classList.add('matched');
            primeraCarta = null;
            parejasEncontradas += 1;
            parejasEl.textContent = `${parejasEncontradas} / 16`;
            audioManager.vuelta();

            if (parejasEncontradas === 16) {
              audioManager.victoria();
              mensajeEl.style.color = '#22c55e';
              mensajeEl.textContent = `🎉 ¡Ganaste en ${movimientos} movimientos!`;
            }
          } else {
            bloqueo = true;
            const cartaAnterior = primeraCarta;
            primeraCarta = null;

            setTimeout(() => {
              cartaAnterior.volteada = false;
              carta.volteada = false;
              cartaAnterior.elemento.classList.remove('flipped');
              carta.elemento.classList.remove('flipped');
              bloqueo = false;

              if (modoFrustrante) {
                movimientos += 2;
                movimientosEl.textContent = String(movimientos);
                const cartasDom = Array.from(tableroEl.children);
                cartasDom.sort(() => Math.random() - 0.5).forEach(el => tableroEl.appendChild(el));
                mensajeEl.style.color = '#ef4444';
                mensajeEl.textContent = '😈 ¡Fallaste! Se mezclaron las cartas y sumaste +2 movimientos.';
                mostrarScreamerAleatorio(true);
              }
            }, modoFrustrante ? 420 : 700);
          }
        }

        inputFotos.addEventListener('change', (e) => {
          const archivos = Array.from(e.target.files || []).slice(0, 16);
          if (archivos.length === 0) return;

          Promise.all(
            archivos.map(file => new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = (ev) => resolve(ev.target.result);
              reader.readAsDataURL(file);
            }))
          ).then((resultados) => {
            fotosSubidas = resultados;
            prepararPartida();
            mensajeEl.style.color = '#38bdf8';
            mensajeEl.textContent = `✅ Se cargaron ${fotosSubidas.length} foto(s) para las parejas.`;
          });
        });

        btnEmojis.addEventListener('click', () => {
          fotosSubidas = [];
          inputFotos.value = '';
          prepararPartida();
        });

        btnReiniciar.addEventListener('click', prepararPartida);
        prepararPartida();
      }
    }
  };

  function cargarJuego(nombreJuego) {
    const juego = juegos[nombreJuego];
    if (!juego) return;

    juegoActualNombre = nombreJuego;
    limpiarJuegoActual();
    detenerScreamer();

    tituloJuego.textContent = juego.titulo;
    instruccionesJuego.textContent = modoFrustrante ? juego.instruccionesFrustrante : juego.instrucciones;

    menuPrincipal.classList.add('hidden');
    pantallaJuego.classList.remove('hidden');
    btnHome.classList.remove('hidden');

    juego.inicializar();
    programarScreamer();
  }

  function mostrarMenu() {
    juegoActualNombre = null;
    escapesBtnHome = 0;
    btnHome.style.transform = 'none';
    limpiarJuegoActual();
    detenerScreamer();
    pantallaJuego.classList.add('hidden');
    btnHome.classList.add('hidden');
    menuPrincipal.classList.remove('hidden');
    areaJuego.innerHTML = '';
  }

  btnHome.addEventListener('click', mostrarMenu);
});