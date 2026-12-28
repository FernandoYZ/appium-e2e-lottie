# Contexto

Qué es Lottie, qué se automatiza y bajo qué reglas. Léelo antes de escribir o cambiar un test.

## La aplicación

**Lottie** es una app Android nativa (Kotlin + Jetpack Compose) para registrar el ciclo menstrual: menstruaciones, registro diario (síntomas, ánimo, energía, agua, notas), calendario, historial y recordatorios. Funciona sin conexión y sin cuenta: todos los datos viven en el teléfono. Solo se conecta una vez al mes para buscar versiones nuevas, y se puede desactivar.

| Dato | Valor |
|------|-------|
| Repositorio | [`FernandoYZ/lottie-app`](https://github.com/FernandoYZ/lottie-app) (público) |
| Application id | `com.fernandoyz.lottie` |
| Actividad de entrada | `.MainActivity` |
| Android mínimo | 8.0 (API 26) |
| Distribución | APK en las [releases de GitHub](https://github.com/FernandoYZ/lottie-app/releases) (no se publica en Google Play) |
| Idioma de la interfaz | Español |

## Qué versión se prueba

La suite corre siempre contra un **APK publicado**, nunca contra un build local: lo que se prueba es lo mismo que instala la gente.

- `pnpm apk` descarga `lottie.apk` de la release fijada en `scripts/download-apk.mjs` (o de `LOTTIE_RELEASE`) y verifica su SHA-256 contra el `lottie.apk.sha256` publicado.
- La primera release con los tags de prueba es **v0.2.1**. Las anteriores no exponen `resource-id` y la suite no funciona con ellas.
- El APK de release está optimizado con R8. Los tags se verificaron sobre ese APK, no solo sobre el de debug.

## Pantallas y navegación

```text
Bienvenida ──▶ Configuración inicial ──▶ Inicio ◀──▶ Calendario ◀──▶ Historial ◀──▶ Ajustes
                                           │            │
                                           ▼            ▼
                                     Registro diario  Ficha del día (hoja inferior)
                                                        │
                                                        ▼
                                                  Registro diario
```

- **Bienvenida** y **Configuración inicial** solo aparecen en la primera apertura, o después de borrar todos los datos desde Ajustes.
- La **configuración inicial** pide marcar al menos una menstruación pasada; «Guardar» está deshabilitado hasta entonces y un inicio en el futuro se rechaza.
- **Inicio** tiene el anillo del ciclo, la franja de la semana y los botones «Menstruación», «Registrar día» y un tercero que cambia según los ajustes («Sexo», «Anticonceptivo» o «Síntomas»).
- El **registro diario** guarda cada cambio al instante: no hay botón de guardar. Desde hoy no se puede avanzar a mañana.
- En el **calendario**, tocar un día abre su **ficha** (fuera del modo edición); en modo edición, tocar un día marca o corrige la menstruación.

## Reglas de la suite

| Regla | Por qué |
|-------|---------|
| Cada test empieza con `resetApp()`: datos borrados y app abierta en la bienvenida | Los tests no dependen del orden ni de lo que guardó otro test |
| Los tests que no prueban el onboarding lo hacen como *arrange* con `completeOnboarding()` | El onboarding se prueba una vez en sus propios casos; en el resto solo prepara el estado |
| «Hoy» es la fecha **del dispositivo** (`deviceToday()`), no la de la computadora | Lottie calcula todo con la fecha del teléfono; la zona horaria del runner no debe influir |
| Los elementos se buscan por **test tag** (`resource-id`), nunca por XPath ni por posición | Los tags no cambian con el diseño ni con el idioma; ver [`selectores.md`](selectores.md) |
| El texto visible solo se usa en las **aserciones** («Hoy», «con registro diario») | Verifica lo que ve la usuaria sin atar la navegación al texto |
| Estado seleccionado = atributo `checked` | Compose expone los chips y las escalas como casillas o botones de opción |

## Dispositivos

- **CI:** emulador Android (API 35, `google_apis`, x86_64) en GitHub Actions, con las animaciones desactivadas.
- **Local:** cualquier teléfono con depuración USB. `resetApp()` **borra los datos de Lottie**: usa un teléfono que solo tenga datos de prueba.
- Si el teléfono tiene un Lottie instalado con otra firma (por ejemplo, un build de debug de Android Studio), desinstálalo antes: el APK de release no se puede instalar encima.
- Si el bloqueo de la app está activado en Ajustes, la suite no puede pasar la pantalla de bloqueo. Con `resetApp()` vuelve a estar desactivado.

## Fuera de alcance (por ahora)

- Recordatorios y notificaciones (necesitan esperar o cambiar la hora del sistema).
- Bloqueo con huella o PIN.
- Copia de seguridad y restauración de archivos.
- iOS: Lottie es solo Android.
