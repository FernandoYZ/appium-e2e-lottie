# Catálogo de casos de prueba

Plan de pruebas de **Lottie**, organizado por **módulo › pantalla**. Cada caso tiene un ID `MÓDULO-PANTALLA-NNN` que también es el prefijo del título del test, así que se puede correr uno solo:

```powershell
pnpm test --mochaOpts.grep "REG-DIA-002"
```

**Cobertura:** 10 de 20 casos automatizados (50 %).

| Módulo | Casos | ✅ | 🐞 | ⏳ | 📝 |
|--------|------:|---:|---:|---:|---:|
| ONB | 5 | 4 | 0 | 1 | 0 |
| REG | 6 | 3 | 0 | 3 | 0 |
| CAL | 6 | 3 | 0 | 3 | 0 |
| INI | 3 | 0 | 0 | 3 | 0 |
| **Total** | **20** | **10** | **0** | **10** | **0** |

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
| ONB-CFG-005 | Marcar una menstruación en el mes anterior con «Mes anterior» | happy | P1 | ⏳ |

## Registro

### Registro diario · `REG-DIA`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| REG-DIA-001 | «Registrar día» abre el registro de hoy (`@smoke`) | happy | P2 | ✅ |
| REG-DIA-002 | Un síntoma y el ánimo se guardan sin botón de guardar | happy | P2 | ✅ |
| REG-DIA-003 | Desde hoy no se puede avanzar a mañana, pero sí volver a ayer | unhappy | P2 | ✅ |
| REG-DIA-004 | Un segundo toque en una opción la desmarca | happy | P2 | ⏳ |
| REG-DIA-005 | El agua sube con «+» y baja con «−», y «−» está deshabilitado en cero | happy | P2 | ⏳ |
| REG-DIA-006 | El diario guarda título y texto, y respeta el límite de caracteres | unhappy | P2 | ⏳ |

## Calendario

### Mes · `CAL-MES`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| CAL-MES-001 | La menstruación guardada en la configuración inicial aparece en el calendario | happy | P1 | ✅ |
| CAL-MES-002 | Un día con registro diario lo indica en el calendario | happy | P2 | ✅ |
| CAL-MES-003 | «Registrar este día» de la ficha abre el registro de ese día | happy | P3 | ✅ |
| CAL-MES-004 | En modo edición, tocar un día pasado marca una menstruación nueva | happy | P1 | ⏳ |
| CAL-MES-005 | «Terminó aquí» acorta la menstruación y «Deshacer» la devuelve | happy | P1 | ⏳ |
| CAL-MES-006 | «Borrar menstruación» la quita del calendario | happy | P1 | ⏳ |

## Inicio

### Inicio · `INI-INI`

| ID | Caso | Tipo | Prioridad | Estado |
|----|------|------|-----------|--------|
| INI-INI-001 | «Menstruación» marca hoy como inicio y «Deshacer» lo revierte | happy | P1 | ⏳ |
| INI-INI-002 | Elegir otro día en la franja de la semana y registrarlo desde «Registrar día» | happy | P2 | ⏳ |
| INI-INI-003 | El ánimo marcado en Inicio aparece en el registro del día | happy | P2 | ⏳ |
