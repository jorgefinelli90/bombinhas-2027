# Floripa 2027

Webapp del viaje a Florianópolis (SC, Brasil), del viernes 12 al sábado 20 de febrero de 2027. Base: chalé en Barra da Lagoa.

- **Dos versiones del plan**: sin auto (bus, barco y Uber) y con auto de Movida del 12 al 17. Se cambia desde Inicio o Ajustes.
- **Calendario** con vistas Día, Semana, Lista y Mes. Se pueden pasar actividades de un día a otro.
- **Mapa** con el recorrido de cada día desde la casa, zonas para caminar y zonas de precaución.
- **Playas y lugares** con fotos de Wikimedia Commons, tips y tiempos de viaje.
- **Restaurantes**, **Súper** (dónde comprar y lista), **Plan B** (lluvia, cansancio, calor, viento, si sobra plata) y recetas.
- **Gastos** con presupuesto de US$ 750, **Conversor** de reales, pesos y dólares, y **Ajustes**.

Es un sitio estático (HTML, CSS y JS, sin build). Los datos que se cargan se guardan en el navegador de cada teléfono; desde Ajustes se pueden compartir con un link.

Para instalarla en el celular: abrir el link y elegir "Agregar a pantalla de inicio".

## Desarrollo

No hay dependencias ni `package.json`: alcanza con [Bun](https://bun.com) 1.5 o posterior.

```sh
bun test   # datos del plan, íconos y archivos para usar sin señal
bun lint
bun check  # tipos
bun fmt    # con --check solo avisa
```

La configuración está en `bunfig.toml` y `tsconfig.json`.
