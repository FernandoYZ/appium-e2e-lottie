# Catálogo de casos de prueba

Plan de pruebas de **Lottie**, organizado por **módulo › pantalla**. Cada caso tiene un ID `MÓDULO-PANTALLA-NNN` que también es el prefijo del título del test, así que se puede correr uno solo:

```powershell
pnpm test --mochaOpts.grep "REG-DIA-002"
```

**Cobertura:** 43 de 43 casos automatizados (100 %): todos pasan con la release v0.3.0 de Lottie. La suite encontró 3 bugs en la 0.2.1, ya corregidos (ver [Bugs encontrados](#bugs-encontrados)). La fluidez se mide aparte: [fluidez.md](fluidez.md).

| Módulo | Casos | ✅ | 🐞 | ⏳ | 📝 |
|--------|------:|---:|---:|---:|---:|
| ONB | 5 | 5 | 0 | 0 | 0 |
| REG | 6 | 6 | 0 | 0 | 0 |
| CAL | 6 | 6 | 0 | 0 | 0 |
| INI | 5 | 5 | 0 | 0 | 0 |
| HIS | 4 | 4 | 0 | 0 | 0 |
| AJU | 17 | 17 | 0 | 0 | 0 |
| **Total** | **43** | **43** | **0** | **0** | **0** |

**Estado:** ✅ automatizado · ⏳ pendiente · 🐞 bug conocido · 📝 comportamiento por definir.
**Tipo:** *happy* (el camino esperado) · *unhappy* (entradas inválidas o acciones no permitidas).
**Prioridad:** P1 datos del ciclo (menstruaciones y predicciones) · P2 registro diario · P3 navegación · P4 calidad visual y accesibilidad.

---

## Onboarding

### Configuración inicial · `ONB-CFG`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| ONB-CFG-001 | La primera apertura lleva de la bienvenida a Inicio al guardar una menstruación (`@smoke`) | happy | P1 | ✅ |
| ONB-CFG-002 | Sin ningún día marcado no se puede guardar | unhappy | P1 | ✅ |
| ONB-CFG-003 | Marcar un día pasado del mes habilita «Guardar» y el día queda marcado | happy | P1 | ✅ |
| ONB-CFG-004 | Un día futuro no queda marcado como inicio («Guardar» sigue deshabilitado) | unhappy | P1 | ✅ |
| ONB-CFG-005 | Marcar una menstruación en el mes anterior con «Mes anterior» | happy | P1 | ✅ |

## Registro

### Registro diario · `REG-DIA`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| REG-DIA-001 | «Registrar día» abre el registro de hoy (`@smoke`) | happy | P2 | ✅ |
| REG-DIA-002 | Un síntoma y el ánimo se guardan sin botón de guardar | happy | P2 | ✅ |
| REG-DIA-003 | Desde hoy no se puede avanzar a mañana, pero sí volver a ayer | unhappy | P2 | ✅ |
| REG-DIA-004 | Un segundo toque en una opción la desmarca | happy | P2 | ✅ |
| REG-DIA-005 | El agua sube con «+» y baja con «−», y «−» está deshabilitado en cero | happy | P2 | ✅ |
| REG-DIA-006 | El diario guarda título y texto, y respeta el límite de caracteres | unhappy | P2 | ✅ |

## Calendario

### Mes · `CAL-MES`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| CAL-MES-001 | La menstruación guardada en la configuración inicial aparece en el calendario | happy | P1 | ✅ |
| CAL-MES-002 | Un día con registro diario lo indica en el calendario | happy | P2 | ✅ |
| CAL-MES-003 | «Registrar este día» de la ficha abre el registro de ese día | happy | P3 | ✅ |
| CAL-MES-004 | En modo edición, tocar un día pasado marca una menstruación nueva | happy | P1 | ✅ |
| CAL-MES-005 | «Terminó aquí» acorta la menstruación y «Deshacer» la devuelve | happy | P1 | ✅ |
| CAL-MES-006 | «Borrar menstruación» la quita del calendario | happy | P1 | ✅ |

## Inicio

### Inicio · `INI-INI`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| INI-INI-001 | «Menstruación» marca hoy como inicio y «Deshacer» lo revierte | happy | P1 | ✅ |
| INI-INI-002 | Elegir otro día en la franja de la semana y registrarlo desde «Registrar día» | happy | P2 | ✅ |
| INI-INI-003 | El ánimo marcado en Inicio aparece en el registro del día | happy | P2 | ✅ |
| INI-INI-004 | En «Sexo» de Inicio, «No he practicado sexo» se desmarca al elegir otra opción | unhappy | P2 | ✅ |
| INI-INI-005 | En «Síntomas» de Inicio (con «Ocultar contenido sexual»), «Todo va bien» se desmarca al elegir un síntoma | unhappy | P2 | ✅ |

## Historial

### Historial · `HIS-HIS`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| HIS-HIS-001 | Con una sola menstruación, «Ciclo medio» explica que hacen falta dos | unhappy | P1 | ✅ |
| HIS-HIS-002 | Con dos menstruaciones, el ciclo medio es la distancia entre sus inicios y la menstruación media cuenta solo las terminadas | happy | P1 | ✅ |
| HIS-HIS-003 | Con dos menstruaciones a más de 90 días, el ciclo medio explica que los ciclos de más de 90 días no cuentan | unhappy | P1 | ✅ |
| HIS-HIS-004 | Tocar el ciclo actual abre su resumen | happy | P3 | ✅ |

## Ajustes

### Ajustes · `AJU-AJU`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| AJU-AJU-001 | «Borrar todos los datos» vuelve a la bienvenida | happy | P1 | ✅ |
| AJU-AJU-002 | «Cancelar» en «Borrar todos los datos» no borra nada | unhappy | P1 | ✅ |
| AJU-AJU-003 | «Ocultar contenido sexual» cambia «Sexo» por «Síntomas» en Inicio | happy | P2 | ✅ |
| AJU-AJU-004 | Una duración de menstruación fuera de 1 a 12 días muestra un error y no se puede guardar | unhappy | P1 | ✅ |
| AJU-AJU-005 | Exportar una copia con una contraseña de menos de 8 caracteres muestra un error | unhappy | P4 | ✅ |
| AJU-AJU-006 | «Avisar de versiones nuevas» viene activado y, al apagarlo, queda apagado | happy | P2 | ✅ |

### Copia de seguridad · `AJU-COP`

La copia es un archivo cifrado con contraseña. Los casos pasan por el selector de archivos real de Android: los archivos de prueba se llaman `lottie-e2e-*` y se borran del teléfono antes de cada caso y al final.

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| AJU-COP-001 | Una copia exportada devuelve los datos al importarla después de borrarlos | happy | P1 | ✅ |
| AJU-COP-002 | Una contraseña incorrecta no importa la copia | unhappy | P1 | ✅ |
| AJU-COP-003 | Un archivo que no es una copia de Lottie no se importa | unhappy | P1 | ✅ |
| AJU-COP-004 | Un archivo vacío no se importa | unhappy | P1 | ✅ |
| AJU-COP-005 | Una copia con un byte cambiado no se importa, aunque la contraseña sea la correcta | unhappy | P1 | ✅ |
| AJU-COP-006 | Exportar con dos contraseñas distintas muestra un error | unhappy | P4 | ✅ |

### Anticonceptivo · `AJU-ANT`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| AJU-ANT-001 | «Pastilla combinada» 24+4 con recordatorio queda resumida en Ajustes («Pastilla combinada · 24+4 · 09:00», o «9:00 AM» con reloj de 12 horas) | happy | P1 | ✅ |
| AJU-ANT-002 | «Siguiente» espera a que se elija un método y, en «Datos», una fecha | unhappy | P1 | ✅ |
| AJU-ANT-003 | «Implante» solo acepta de 1 a 12 años de duración | unhappy | P1 | ✅ |
| AJU-ANT-004 | «Minipíldora» no pide datos: pasa del método al recordatorio | happy | P1 | ✅ |
| AJU-ANT-005 | «Quitar método anticonceptivo» quita el método: Ajustes vuelve a «Añadir» y el registro no pregunta | happy | P1 | ✅ |
| AJU-ANT-006 | Con «Ocultar contenido sexual», Inicio marca el anticonceptivo del día y el registro lo refleja | happy | P2 | ✅ |
| AJU-ANT-007 | «Parche»: Calendario muestra los días de cambio y el de hoy como registrado | happy | P1 | ✅ |
| AJU-ANT-008 | Una fecha que pasó sin registro queda atrasada en Calendario hasta que se registra | unhappy | P1 | ✅ |

## Bugs encontrados

Encontrados por la suite en Lottie 0.2.1 y corregidos en la 0.2.2. Sus casos ahora verifican la corrección.

| Caso | Bug | Versión | Evidencia |
|------|-----|---------|-----------|
| INI-INI-004, INI-INI-005 | El registro rápido de Inicio no respeta las opciones excluyentes: en «Sexo», «No he practicado sexo» y «Sexo con protección» quedan marcadas a la vez; en «Síntomas», «Todo va bien» y «Dolor de cabeza» también. El registro diario sí las respeta. | v0.2.1 | Verificado en el dispositivo. `HistoryViewModel.onSexToggled` / `onSymptomToggled` usan un toggle simple; `DailyLogEditing.toggle` aplica la opción excluyente |
| HIS-HIS-003 | Con dos menstruaciones separadas por más de 90 días (y ningún ciclo excluido), la ⓘ de «Ciclo medio» dice «todos los ciclos están excluidos». | v0.2.1 | Verificado en el dispositivo. `allCyclesExcluded = averageCycleLengthDays == null && records.size >= 2` (`HistoryViewModel`), y el promedio descarta los ciclos de más de 90 días (`CycleStatistics`) |
| AJU-AJU-001 | Si en la misma sesión se hace la configuración inicial y luego «Borrar todos los datos», los datos se borran pero Lottie se queda en Ajustes, sin datos y sin configuración inicial; la bienvenida solo vuelve al reiniciar la app. Si la app se abrió con datos ya guardados, sí vuelve a la bienvenida. | v0.2.1 | Reproducido solo con `adb`, sin Appium. Causa: `StartViewModel.retry` vuelve a dar el mismo estado inicial y el NavHost no se recrea; la 0.2.2 lo recrea con un contador de sesión |
