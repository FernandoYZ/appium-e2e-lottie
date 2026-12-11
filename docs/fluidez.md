# Fluidez y animaciones

Medición de cuadros lentos en los flujos principales de **Lottie v0.2.1**, con el contador de cuadros de Android (`dumpsys gfxinfo`). El contador se reinicia antes de cada flujo y se lee al terminarlo.

```powershell
pnpm test:perf
```

El resultado queda en la consola, en el reporte de Allure y en `logs/fluidez.json`. El spec (`tests/rendimiento/fluidez.perf.ts`) no forma parte de `pnpm test`: mide, no aprueba ni rechaza.

> Solo tiene sentido en un teléfono real. El emulador de CI dibuja por software y sus números no dicen nada de la app.

## Resultados

Samsung Galaxy S25 (pantalla de 120 Hz: cada cuadro tiene 8,3 ms), 9 de diciembre de 2026, dos corridas seguidas. Los valores son de la segunda; la primera dio lo mismo con diferencias de ±1 cuadro.

| Flujo | Cuadros | Lentos (*janky*) | p50 | p90 | p95 | p99 |
|-------|--------:|-----------------:|----:|----:|----:|----:|
| Configuración inicial: cambiar de mes (6 veces) | 273 | 7 (2,6 %) | 5 ms | 5 ms | 7 ms | 19 ms |
| Inicio: recorrer la franja de la semana | 320 | 7 (2,2 %) | 5 ms | 7 ms | 10 ms | 18 ms |
| Navegación entre pestañas (6 cambios) | 369 | 8 (2,2 %) | 5 ms | 6 ms | 7 ms | 23 ms |
| Calendario: scroll rápido de meses | 868 | 13 (1,5 %) | 5 ms | 6 ms | 6 ms | 11 ms |
| Registro diario: scroll rápido | 435 | 4 (0,9 %) | 5 ms | 8 ms | 9 ms | 9 ms |

## Lectura

- **La app es fluida en este teléfono.** En todos los flujos, el 95 % de los cuadros se dibuja en 10 ms o menos, y los cuadros lentos no pasan del 2,6 %. Ningún flujo medido muestra un problema de fluidez.
- **Los pocos cuadros lentos se concentran en el cambio de pestaña, la franja de la semana y el cambio de mes** (p99 de 18 a 23 ms, es decir, 2 o 3 cuadros perdidos de vez en cuando). En los scrolls, que es donde más se nota, el p99 es de 9 a 11 ms.
- **Todos los cuadros lentos son del hilo principal** («Slow UI thread» coincide con «Frame deadline missed» en cada flujo). Es coherente con lo que se ve en el código, aunque no está demostrado: los datos de Inicio e Historial (`HistoryUiState`: ciclos, promedios, estado del anillo) se recalculan durante la composición, en el hilo principal, cada vez que cambia el estado, por ejemplo al elegir otro día de la franja.
- **Límite de la medición:** es un teléfono de gama alta. En un teléfono de gama baja, ese trabajo en el hilo principal sería lo primero en notarse.

## Animaciones que afectan a los tests

| Animación | Duración | Cómo la maneja la suite |
|-----------|----------|-------------------------|
| Cambio de mes en la configuración inicial | deslizamiento del paginador | `SetupScreen.markDay` espera a que el día deje de moverse |
| Diálogos (por ejemplo, «Borrar todos los datos») | entrada con escala | `SettingsScreen.confirmDialog` espera a que el botón deje de moverse; un toque antes cae fuera y cierra el diálogo |
| Cambio de pestaña | fundido de 150 ms | las esperas de cada pantalla (`waitForOpen`) |
| Pantallas que se abren encima (registro diario, resumen del ciclo) | deslizamiento de 250 ms | `waitForOpen` |
| Anillo de Inicio | 700 ms cada vez que se vuelve a Inicio | no hace falta esperarlo: ningún test lee el anillo |
