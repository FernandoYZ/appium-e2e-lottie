# Selectores

Lottie expone sus `testTag` de Compose como `resource-id` (`testTagsAsResourceId = true`), sin el prefijo del paquete. Por eso un tag se busca tal cual:

```ts
$('android=new UiSelector().resourceId("welcome_start_button")')
```

En el código no se escribe ese texto: los Page Objects usan `byTag(tag)` (`src/support/selectors.ts`).

> [!NOTE]
> Los tags se agregaron en Lottie en el commit `75d32b3` (*feat(e2e): expose Compose test tags as resource ids*) y salieron en la release **v0.2.1**. Los de Ajustes, Historial y el resumen de ciclo vienen del commit `3920628` (*feat(e2e): test tags for Ajustes, Historial and the cycle summary*), todavía sin release: hasta entonces se prueban con `pnpm apk:local`. Si Lottie agrega o renombra un tag, actualiza esta tabla y el Page Object en el mismo cambio.

## Tags fijos

| Pantalla | Tag | Elemento |
|----------|-----|----------|
| Bienvenida | `welcome_start_button` | «Comenzar» |
| Configuración inicial | `setup_save_button` | «Guardar» |
| Bloqueo | `lock_unlock_button` | «Desbloquear» |
| Barra inferior | `nav_tab_home` · `nav_tab_calendar` · `nav_tab_history` · `nav_tab_settings` | Pestañas Inicio · Calendario · Historial · Ajustes |
| Inicio | `home_ring` | Anillo del ciclo |
| Inicio | `home_menstruation_button` · `home_log_day_button` · `home_quick_button` | «Menstruación» · «Registrar día» · botón rápido |
| Calendario de un mes (configuración inicial) | `calendar_previous_month` · `calendar_next_month` | Mes anterior · mes siguiente |
| Calendario | `calendar_edit` · `calendar_edit_done` | «Editar menstruaciones» · «Listo» |
| Calendario | `calendar_today` | Botón «Hoy» (solo cuando el mes actual no está en pantalla) |
| Ficha del día | `day_detail_log` | «Registrar este día» |
| Ficha del día | `day_detail_add` · `day_detail_change_end` · `day_detail_delete` · `day_detail_start_in_future` | «Empezó aquí» · «Terminó aquí» · «Borrar menstruación» · inicio en el futuro |
| Registro diario | `daily_log_back` · `daily_log_date` | «Volver» · título del día («Hoy» o la fecha) |
| Registro diario | `daily_log_previous_day` · `daily_log_next_day` | «Día anterior» · «Día siguiente» |
| Registro diario | `daily_log_water_add` · `daily_log_water_remove` | Agua + · agua − (la tarjeta «Agua» está oculta por defecto: se agrega desde «Modificar categorías»). La cantidad («0 L», «0,25 L») es un texto sin tag |
| Modificar categorías | *(sin tags)* | Se abre con el texto «Modificar categorías» al final del registro. Botones por accesibilidad: «Agregar <categoría> al registro» · «Quitar <categoría> del registro»; se cierra con «Listo» |
| Registro diario | `daily_log_note_title` · `daily_log_note` | Título y texto del diario |
| Cualquier pantalla con «Deshacer» | `undo_button` | «Deshacer» |
| Ajustes | `settings_screen` | La pantalla (lista desplazable) |
| Ajustes | `settings_period_length` · `settings_luteal_length` | Campos «Duración de la menstruación» · «Fase lútea» |
| Ajustes | `settings_period_length_support` · `settings_luteal_length_support` | Línea bajo el campo: el error, si hay, y el valor en uso |
| Ajustes | `settings_cycle_save` | «Guardar» de la tarjeta «Ciclo» |
| Ajustes | `settings_hide_sexual` | Interruptor «Ocultar contenido sexual» |
| Ajustes | `settings_export` · `settings_import` · `settings_backup_message` | «Exportar copia» · «Importar copia» · mensaje del resultado |
| Ajustes | `settings_erase` | «Borrar todos los datos» |
| Diálogo «Borrar todos los datos» | `erase_dialog_body` · `erase_dialog_confirm` · `erase_dialog_cancel` | Texto · «Borrar» · «Cancelar» |
| Diálogo «Exportar copia» | `export_password` · `export_password_repeat` · `export_password_error` | Contraseña · repetición · error |
| Diálogo «Exportar copia» | `export_dialog_continue` · `export_dialog_cancel` | «Continuar» · «Cancelar» |
| Diálogo «Importar copia» | `import_password` · `import_wrong_password` · `import_dialog_confirm` · `import_dialog_cancel` | Contraseña · error · confirmar · «Cancelar» |
| Historial | `history_list` · `history_empty` · `history_empty_action` | Lista con datos · texto sin datos · su botón |
| Historial | `history_tile_cycle` · `history_tile_period` | Tarjetas «Ciclo medio» · «Menstruación media»; su `content-desc` es la frase que lee TalkBack |
| Historial | `history_tile_cycle_info` · `history_tile_cycle_info_text` (igual con `period`) | ⓘ de la tarjeta (solo sin media) · texto del diálogo |
| Resumen de un ciclo | `summary_log_today` | «Registrar hoy» (ciclo actual sin días registrados) |

## Tags con patrón

| Patrón | Ejemplo | Dónde |
|--------|---------|-------|
| `day_<fecha ISO>` | `day_2026-12-05` | Cada día de la configuración inicial, la franja de Inicio y el calendario |
| `history_cycle_<fecha ISO de inicio>` | `history_cycle_2026-12-10` | Cada fila de ciclo en Historial; abre su resumen |
| `log_option_<recurso de string>` | `log_option_symptom_cramps` (Cólicos) | Cada opción del registro diario: flujo, coágulos, ánimo, síntomas, flujo vaginal, digestión, sexo, deseo, pruebas |
| `<recurso del título>_<nivel>` | `daily_log_mood_level_4` | Escalas de 1 a 5: `daily_log_mood_level_N` (ánimo) y `daily_log_energy_level_N` (energía), en Inicio y en el registro diario |

El nombre del recurso de string se ve en `app/src/main/res/values/strings.xml` de Lottie. Algunos usados por la suite:

| Recurso | Texto |
|---------|-------|
| `flow_light` · `flow_medium` · `flow_heavy` · `flow_clots` | Ligero · Medio · Abundante · Coágulos de sangre |
| `symptom_cramps` · `symptom_headache` · `symptom_fatigue` · `symptom_all_good` | Cólicos · Dolor de cabeza · Fatiga · Todo va bien |

## Estado y descripciones

- **Seleccionado:** Compose expone los chips y los niveles como casillas o botones de opción, así que el estado está en el atributo `checked` (`"true"` / `"false"`), no en `selected`.
- **Deshabilitado:** atributo `enabled` (`toBeDisabled()` / `toBeEnabled()`).
- **Días:** el `content-desc` de un día dice su estado como lo lee TalkBack: `«<fecha>, menstruación registrada»`, `«…, con registro diario»`, `«…, ventana fértil estimada»`, y empieza con «Hoy, » cuando es hoy. Las aserciones usan `toContain` con la parte que interesa.

## Ventanas aparte

La ficha del día es una hoja inferior (`ModalBottomSheet`) que Android dibuja en su propia ventana. Lottie repite `testTagsAsResourceId` dentro de la hoja para que sus tags también sean `resource-id`. Los diálogos (`AlertDialog`) son también ventanas aparte: Lottie hace lo mismo con `Modifier.exposeTestTags()`.

## Cómo inspeccionar una pantalla

Con el teléfono conectado y Lottie abierto en la pantalla que interesa:

```powershell
adb shell uiautomator dump /sdcard/ui.xml
adb shell cat /sdcard/ui.xml
```

Busca `resource-id="…"` en el resultado. También sirve [Appium Inspector](https://github.com/appium/appium-inspector) con las mismas *capabilities* de `wdio.conf.ts`.
