// Globales que los scripts de js/ se pasan entre sí, para bun check.
declare var L: any; // Leaflet, desde unpkg
declare var D: any; // js/data.js
declare var PLACES: Record<string, any>; // js/content.js
declare var ZONES: any[];
declare var PLANB: Record<string, any>;
declare var RECETAS: any[];
declare var ic: (nombre: string, clase?: string) => string; // js/icons.js
declare var FOTOS: Record<string, any[]>; // js/fotos.js
declare var SLIDES: Record<string, any[]>; // js/slides.js
