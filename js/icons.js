// Íconos propios: trazo recto de 24x24 y una sola pieza pintada de amarillo (clase f), como la borda de las baleeiras.
(function () {
  const I = {
    // actividades
    avion:
      '<path class="f" d="M10 9h4v5h-4z"/><path d="M12 2.5l2 3V10l7 4.5v2L14 14.500v4l2.500 2v1L12 20.300 7.500 21.500v-1l2.500-2v-4L3 16.500v-2L10 10V5.500z"/>',
    auto: '<path class="f" d="M7.500 7h9l1.500 4H6z"/><path d="M3 17v-5l3-1 2-5h8l2 5 3 1v5zM3 17v2.500h3V17M18 17v2.500h3V17M6 14h2.500M15.500 14H18"/>',
    bus: '<path class="f" d="M5 7h14v5H5z"/><path d="M4 4h16v14H4zM4 12h16M6 18v3h3v-3M15 18v3h3v-3M7 15h2M15 15h2"/>',
    barco: '<path class="f" d="M4 15h16l-.8 2.500H4.800z"/><path d="M2.500 13h19L18.500 20h-13zM8 13V8h7l2 5M11 8V4"/>',
    kayak: '<path class="f" d="M9 13h6v3H9z"/><path d="M2 13h20l-4 5H6zM5 4l12 7M4 5.500L6 2.500M16 12l2.500-3"/>',
    ruta: '<circle class="f" cx="18" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M15 6H8v6h8v6H7M5 16h3v4H4v-4z"/>',
    casa: '<path class="f" d="M10 14h4v6h-4z"/><path d="M2.500 12L12 4l9.500 8M5 10v10h14V10M10 20v-6h4v6"/>',
    carrito:
      '<path class="f" d="M7 11h12l-.7 3H7.600z"/><path d="M2 4h3l3 12h10l2.500-9H6"/><circle cx="9" cy="20" r="1.500"/><circle cx="17" cy="20" r="1.500"/>',
    sombrilla:
      '<path class="f" d="M9 11c0-4 1-7 3-7s3 3 3 7z"/><path d="M3 11c0-4.500 4-7.500 9-7.500s9 3 9 7.500zM12 11v10M7 21h10"/>',
    bowl: '<path class="f" d="M7 11c0-3 2-5 5-5s5 2 5 5z"/><path d="M3 11h18c0 5-3 8-6 9H9c-3-1-6-4-6-9zM15 6l3-3"/>',
    bota: '<path class="f" d="M5 16h15v2H5z"/><path d="M6 3h7v8l7 3v6H5V11zM13 7h-3M13 10h-3"/>',
    atardecer:
      '<path class="f" d="M7 14a5 5 0 0 1 10 0z"/><path d="M7 14a5 5 0 0 1 10 0M2 14h20M5 18h14M9 21h6M12 3v3M4 7l2 2M20 7l-2 2"/>',
    plato:
      '<circle class="f" cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6"/><path d="M3 3v6M3 9v12M21 3v18M21 3c-2 2-2 6 0 9"/>',
    isla: '<path class="f" d="M5 18c2-4 12-4 14 0z"/><path d="M2 18h20M5 18c2-4 12-4 14 0M12 15c0-4 0-6 1-8M13 7c-2-3-5-3-7-1M13 7c2-3 5-2 6 0M13 7c2 0 4 2 4 4"/>',
    pez: '<path class="f" d="M9 9.500c2-1 4-1 6 0v5c-2 1-4 1-6 0z"/><path d="M2 7l5 5-5 5zM7 12c3-6 11-6 15 0-4 6-12 6-15 0z"/><path d="M18 11v.500"/>',
    laguna: '<path class="f" d="M4 15h16v3H4z"/><path d="M2 13l6-8 4 5 3-3 7 6M2 16h20M5 20h14"/>',
    iglesia:
      '<path class="f" d="M10 15h4v6h-4z"/><path d="M12 2v6M10 4h4M7 12l5-4 5 4v9H7zM3 21v-6l4-2M21 21v-6l-4-2M2 21h20"/>',
    tabla:
      '<path class="f" d="M9.500 11l4-3 1.500 2-4 3z"/><path d="M4 17c-2-2 0-4 2-5.500L15 5c2-1.500 4-2 5-.500s0 3.500-2 5L9 16c-2 1.500-4 2-5 1zM3 21h18"/>',
    pastel:
      '<path class="f" d="M6 14c1-4 11-4 12 0z"/><path d="M3 17c0-13 18-13 18 0zM3 17v2h2v-2M8 17v2h2v-2M14 17v2h2v-2M19 17v2h2v-2"/>',
    puente:
      '<path class="f" d="M2 15h20v2H2z"/><path d="M2 15h20M7 21V4M17 21V4M7 5c2 9 8 9 10 0M7 5l-5 8M17 5l5 8M12 12v3"/>',
    llave:
      '<circle class="f" cx="7" cy="12" r="2"/><circle cx="7" cy="12" r="4.500"/><path d="M11.500 12H22v4M17.500 12v3"/>',
    helado:
      '<path class="f" d="M7 10a5 5 0 0 1 10 0z"/><path d="M6 10a6 6 0 0 1 12 0zM7 10l5 12 5-12M9.500 15.500L15 10.500"/>',
    correr:
      '<circle class="f" cx="15" cy="4.500" r="2"/><circle cx="15" cy="4.500" r="2"/><path d="M6 10l4-2.500 4 1.500-3 5 4 2.500V22M11 14l-2 4H4M14 9l2 3h4"/>',
    sandwich: '<path class="f" d="M4 12h16v3H4z"/><path d="M4 11c0-7 16-7 16 0zM3 12h18v3H3zM4 15h16v4H4z"/>',
    tortuga:
      '<path class="f" d="M9 9h5v4H9z"/><path d="M4 15c0-11 15-11 15 0zM19 13h3v-3h-2.500M6 15v4h3v-4M14 15v4h3v-4"/>',
    camaron:
      '<path class="f" d="M7 11h4v4H7z"/><path d="M19 6h-8c-10 0-10 13 0 13h2v-4h-2c-3 0-3-4 0-4h8zM19 6l3-3M19 8h3M13 19l3 2.500M13 17h4M11 6v5"/>',
    valija: '<path class="f" d="M4 12h16v3H4z"/><path d="M4 7h16v13H4zM9 7V3h6v4M4 12h16"/>',
    pasaporte:
      '<circle class="f" cx="12" cy="10" r="3"/><path d="M5 2.500h14v19H5zM9 17h6"/><circle cx="12" cy="10" r="3"/>',
    estrella:
      '<path class="f" d="M12 8l1.500 3 3 .5-2.300 2 .800 3-3-1.500-3 1.500.8-3-2.300-2 3-.5z"/><path d="M12 2.500l3 6.200 6.500.8-4.800 4.600 1.300 6.700-6-3.300-6 3.300 1.300-6.700L2.500 9.500l6.500-.8z"/>',
    snorkel: '<path class="f" d="M5 9h10v3H5z"/><path d="M3 7h14v6h-5l-2-2-2 2H3zM21 2v13c0 4-8 4-8 0"/>',
    // clima
    sol: '<circle class="f" cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    solnube:
      '<circle class="f" cx="9" cy="8" r="3.500"/><path d="M9 2v1.500M3 8h1.500M4.800 3.800l1 1M13.200 3.800l-1 1M5.500 9a3.500 3.500 0 1 1 6.500-2.500M6 20h12a4 4 0 0 0 0-8 5.500 5.500 0 0 0-10.500 1A3.500 3.500 0 0 0 6 20z"/>',
    nube: '<path class="f" d="M6 15h13v3H6z"/><path d="M6 19h12a4.500 4.500 0 0 0 0-9 6 6 0 0 0-11.500 1.500A3.800 3.800 0 0 0 6 19z"/>',
    niebla: '<path class="f" d="M4 10h13v3H4z"/><path d="M4 6h16M2 10h16M6 14h16M4 18h12"/>',
    llovizna:
      '<path class="f" d="M7 9h10v3H7z"/><path d="M6 14h12a4 4 0 0 0 0-8 5.500 5.500 0 0 0-10.500 1A3.500 3.500 0 0 0 6 14zM9 17v2M15 17v2"/>',
    lluvia:
      '<path class="f" d="M7 9h10v3H7z"/><path d="M6 14h12a4 4 0 0 0 0-8 5.500 5.500 0 0 0-10.500 1A3.500 3.500 0 0 0 6 14zM8 17l-1.500 4M12.500 17L11 21M17 17l-1.500 4"/>',
    tormenta:
      '<path class="f" d="M13 11l-4 6h3l-1 5 5-7h-3l2-4z"/><path d="M8 14H6a3.500 3.500 0 0 1 1.500-7A5.500 5.500 0 0 1 18 6a4 4 0 0 1 0 8M13 11l-4 6h3l-1 5 5-7h-3l2-4z"/>',
    termometro: '<circle class="f" cx="12" cy="17" r="2.500"/><path d="M9.500 3h5v10a5 5 0 1 1-5 0zM12 8v7"/>',
    gota: '<path class="f" d="M8 14h8c0 3-2 4.500-4 4.500S8 17 8 14z"/><path d="M12 2.500c4 5 6 8 6 11.500a6 6 0 0 1-12 0c0-3.500 2-6.500 6-11.500z"/>',
    ola: '<path class="f" d="M3 17h18v2H3z"/><path d="M2 16c4 0 4-10 11-10 5 0 7 5 4 7-2 1-4-1-3-3M2 20h20M14 16h8"/>',
    // secciones
    calendario:
      '<path class="f" d="M3 5h18v4H3z"/><path d="M3 5h18v16H3zM3 9h18M8 2.500V6M16 2.500V6M7 13h2M11 13h2M15 13h2M7 17h2M11 17h2"/>',
    mapa: '<path class="f" d="M9 4l6 3v13l-6-3z"/><path d="M3 6l6-2 6 3 6-2v13l-6 2-6-3-6 2zM9 4v13M15 7v13"/>',
    billetes: '<path class="f" d="M5 10h14v6H5z"/><path d="M2 7h20v12H2zM5 4h14"/><circle cx="12" cy="13" r="2.500"/>',
    cambio: '<path class="f" d="M15 4l6 4-6 4z"/><path d="M3 8h12M15 4l6 4-6 4zM21 17H9M9 13l-6 4 6 4z"/>',
    cama: '<path class="f" d="M10 11h11v4H10z"/><path d="M3 5v15M3 16h18M21 20v-9H10v5M5.500 13h2M14 3h5l-5 5h5"/>',
    olla: '<path class="f" d="M5 12h14v3H5z"/><path d="M4 9h16v11H4zM2 12h2M20 12h2M3 9h18M10 9V6h4v3"/>',
    // recetas
    guiso:
      '<path class="f" d="M5 12h14v2H5z"/><path d="M3 12h18l-2 8H5zM8 9c-2-2 2-3 0-6M12 9c-2-2 2-3 0-6M16 9c-2-2 2-3 0-6"/>',
    cuchara: '<path class="f" d="M5 14h14v2H5z"/><path d="M3 14h18c-1 4-3 6-5 6H8c-2 0-4-2-5-6zM12 14l7-11"/>',
    zapallo:
      '<path class="f" d="M9 8h6v12H9z"/><path d="M12 8c-12-3-12 13-3 12h6c9 1 9-15-3-12zM9 8.500v11M15 8.500v11M12 8c0-3 1-4 3-5"/>',
    tapioca:
      '<path class="f" d="M5 14c2-6 12-6 14 0z"/><path d="M2 17c0-14 20-14 20 0zM2 17h20M8 13l1 1M12 11l1 1M16 13l-1 1"/>',
    banana:
      '<path class="f" d="M7 14c5 0 9-3 10-8l2 1c0 7-6 11-12 10z"/><path d="M17 3l3 .5c2 9-5 17-16 15l-.5-3C11 16 16 12 17 6z"/>',
    acai: '<circle class="f" cx="8" cy="16" r="4"/><circle cx="8" cy="16" r="4"/><circle cx="16.500" cy="16" r="4"/><path d="M8 12c0-4 2-7 6-9M16.500 12c0-4-1-6-2.500-9M14 3c3-1 5 0 7 2-3 1-5 1-7-2z"/>',
    brigadeiro:
      '<path class="f" d="M6 15h12l-1.500 5h-9z"/><path d="M6 14a6 6 0 1 1 12 0zM5 14h14l-2 7H7zM10 10h1M13 8h1M14 11h1M10 14v7M14 14v7"/>',
    // acciones
    pin: '<circle class="f" cx="12" cy="10" r="2.500"/><path d="M12 21.500c-5-6-7-8.500-7-12a7 7 0 0 1 14 0c0 3.500-2 6-7 12z"/>',
    foto: '<circle class="f" cx="12" cy="13" r="3"/><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3.500"/>',
    alerta: '<path class="f" d="M12 7l5 11H7z"/><path d="M12 3l10 18H2zM12 10v5M12 17.500v.5"/>',
    dado: '<path class="f" d="M4 14h16v6H4z"/><path d="M4 4h16v16H4z"/><path d="M8 7v2M16 15v2M12 11v2M16 7v2M8 15v2" stroke-width="2.5"/>',
    compartir: '<path class="f" d="M4 15h16v5H4z"/><path d="M4 12v8h16v-8M12 15V3M7.500 7.500L12 3l4.500 4.500"/>',
    bajar: '<path class="f" d="M4 16h16v4H4z"/><path d="M4 13v7h16v-7M12 3v12M7.500 10.500L12 15l4.500-4.500"/>',
    traer: '<path class="f" d="M13 13h7v7h-7z"/><path d="M13 13h7v7h-7zM4 4v12h6M7 13l3 3-3 3"/>',
    mas: '<path d="M12 4v16M4 12h16"/>',
    refrescar: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 2.500V8h-5.500"/>',
    externo: '<path d="M7 17L18 6M9 6h9v9"/>',
    cerrar: '<path d="M5 5l14 14M19 5L5 19"/>',
    editar: '<path class="f" d="M14 6l4 4-2 2-4-4z"/><path d="M4 20l1-5L16 4l4 4L9 19z"/>',
    borrar: '<path class="f" d="M7 9h10v3H7z"/><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
  };
  window.ic = (n, cls = '') =>
    `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.estrella}</svg>`;
})();
