# appium-e2e-lottie

![Appium](https://img.shields.io/badge/appium-3-662D91?logo=appium&logoColor=white)
![WebdriverIO](https://img.shields.io/badge/webdriverio-10-EA5906?logo=webdriverio&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-strict-3178C6?logo=typescript&logoColor=white)
![Android](https://img.shields.io/badge/android-UiAutomator2-3DDC84?logo=android&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)

Pruebas de extremo a extremo con **Appium** y **WebdriverIO** para **[Lottie](https://github.com/FernandoYZ/lottie-app)**, una app Android nativa (Jetpack Compose) para registrar el ciclo menstrual.

La suite prueba **el APK publicado**, no un build local: descarga la release de GitHub, verifica su SHA-256 y la instala en un teléfono o en un emulador.

## Qué se prueba

| Área | Casos |
|------|-------|
| Onboarding › Configuración inicial | De la bienvenida a Inicio guardando una menstruación; «Guardar» deshabilitado sin días marcados o con un día futuro |
| Registro › Registro diario | «Registrar día» abre hoy; síntomas y ánimo se guardan solos; desde hoy no se avanza a mañana |
| Calendario › Mes | La menstruación y el registro diario aparecen en el día; la ficha del día abre su registro |

El plan completo, con lo pendiente, está en [`docs/casos-de-prueba.md`](docs/casos-de-prueba.md).

## Requisitos

- [Node.js](https://nodejs.org) **26.12.1 o superior** (lo exige WebdriverIO 10) y [pnpm](https://pnpm.io).
- [Android SDK](https://developer.android.com/studio) con `adb` en el `PATH` y `ANDROID_HOME` definido.
- Java 17 o superior (lo usa el driver UiAutomator2).
- Un teléfono con depuración USB **que solo tenga datos de prueba**, o un emulador: cada test borra los datos de Lottie.

## Inicio rápido

```powershell
pnpm install
pnpm doctor         # revisa que Android SDK, Java y el driver estén listos
pnpm apk            # descarga lottie.apk de la release y verifica su SHA-256
pnpm test           # toda la suite
pnpm report         # abre el reporte de Allure
```

| Script | Uso |
|--------|-----|
| `pnpm apk [tag]` | Descarga `lottie.apk` a `local/` (por defecto la release fijada en el script, o `LOTTIE_RELEASE`) |
| `pnpm apk:local [ruta]` | Compila `lottie.apk` desde una copia local de Lottie (la ruta, o `LOTTIE_PROJECT`) y lo deja en `local/`, para probar correcciones antes de publicar una release |
| `pnpm test` | Toda la suite |
| `pnpm test:smoke` | Solo los casos `@smoke` |
| `pnpm test:perf` | Mide la fluidez de los flujos principales en un teléfono real ([docs/fluidez.md](docs/fluidez.md)) |
| `pnpm seed` | Borra Lottie en el teléfono y carga dos años de datos de ejemplo (26 menstruaciones, 568 días registrados) importando una copia generada; `pnpm test` los vuelve a borrar |
| `pnpm report` | Genera y abre el reporte de Allure de la última ejecución |
| `pnpm typecheck` | Verificación de tipos |
| `pnpm lint` | Reglas recomendadas de [Biome](https://biomejs.dev) (solo lint, no reformatea) |
| `pnpm doctor` | Diagnóstico del driver UiAutomator2 |

Un caso o un módulo:

```powershell
pnpm test --mochaOpts.grep "REG-DIA-002"   # un caso
pnpm test --mochaOpts.grep "CAL-"          # todo el módulo Calendario
pnpm test --spec tests/registro            # una carpeta
```

### Configuración

Copia `.env.example` como `.env` si necesitas cambiar algo:

| Variable | Qué hace |
|----------|----------|
| `LOTTIE_RELEASE` | Release que descarga `pnpm apk` (por ejemplo, `v0.2.1`) |
| `LOTTIE_PROJECT` | Copia local de Lottie que compila `pnpm apk:local` |
| `LOTTIE_APK` | APK a instalar; por defecto `local/lottie.apk` |
| `ANDROID_UDID` | Serie del dispositivo (`adb devices`) cuando hay más de uno conectado |

> [!WARNING]
> Si el teléfono tiene Lottie instalado con otra firma (por ejemplo, un build de debug de Android Studio), desinstálalo antes: el APK de release no se puede instalar encima. `pnpm apk:local` compila el build de release, firmado con la misma clave que las releases si la copia local la tiene configurada.

## Arquitectura

```text
appium-e2e-lottie/
├── src/
│   ├── screens/        # Page Objects: un archivo por pantalla, elementos por test tag
│   ├── flows/          # Pasos de preparación compartidos (completeOnboarding)
│   ├── support/        # resetApp, fecha del dispositivo, selectores y pasos de Allure
│   └── data/           # Datos fijos de Lottie (application id)
├── tests/<módulo>/<pantalla>.spec.ts
├── docs/
│   ├── contexto.md         # Qué es Lottie, pantallas y reglas de la suite
│   ├── selectores.md       # Catálogo de test tags
│   └── casos-de-prueba.md  # Catálogo de casos y cobertura
├── scripts/download-apk.mjs
├── .github/workflows/e2e.yml   # Emulador Android en GitHub Actions
└── wdio.conf.ts
```

| Decisión | Por qué |
|----------|---------|
| Selectores por **test tag** (`resource-id`) | No cambian con el diseño ni con los textos; Lottie los expone con `testTagsAsResourceId` |
| Page Objects por pantalla | Si cambia una pantalla, se corrige en un solo lugar |
| `resetApp()` antes de cada test | Cada test empieza en la bienvenida, sin depender de otro test ni del orden |
| Fecha del dispositivo | Lottie calcula «hoy» con el reloj del teléfono, no con el del runner |
| APK de la release con SHA-256 | Se prueba exactamente lo que se instala la gente |
| Pasos numerados con `step()` | El reporte de Allure se lee como un caso de prueba manual |
| Diagnóstico al fallar | Allure guarda la captura, el árbol de la pantalla (page source) y el logcat del test; el CI sube además los logs de Appium |
| IDs `MÓDULO-PANTALLA-NNN` | Cada caso del catálogo se corre y se rastrea por su ID |
| Emulador en CI | La suite corre en cada push sin depender de un teléfono físico |

Más detalle en [`docs/contexto.md`](docs/contexto.md) y [`docs/selectores.md`](docs/selectores.md).

## Licencia

Copyright (C) 2026 Fernando Yovera

El código de esta suite es software libre bajo la [GNU GPL, versión 3](LICENSE) (`GPL-3.0-only`), la misma licencia que Lottie: puedes usarlo, modificarlo y distribuirlo, pero si distribuyes una versión modificada debes ofrecer su código con la misma licencia. Se ofrece sin ninguna garantía.
