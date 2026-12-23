title: Tipos de etiquetas NFC: NTAG213 vs. NTAG215 vs. NTAG216
seoTitle: NTAG213 vs NTAG215 vs NTAG216: ¿qué etiqueta NFC?
description: Compara tipos de etiquetas NFC: memoria, alcance y usos de NTAG213, NTAG215 y NTAG216, y los tipos 1–5 del NFC Forum. Elige el chip ideal para tarjetas.
imageAlt: Varias etiquetas NFC redondas tipo sticker sobre una mesa
keywords: tipos de etiquetas NFC, NTAG213 vs NTAG215, NTAG216, tipo de etiqueta NFC Forum, memoria sticker NFC
---
Si buscas stickers o tarjetas NFC, pronto verás códigos como NTAG213, NTAG215 y NTAG216. Se ven casi iguales, funcionan con los mismos celulares y cuestan más o menos lo mismo. Entonces, ¿cuál es la diferencia y realmente importa para tu proyecto?

Esta guía explica los tipos de etiquetas NFC en lenguaje sencillo, compara los chips más populares y muestra cuál conviene para tarjetas de presentación, tarjetas de reseñas y stickers inteligentes.

:::takeaways
- El NFC Forum define los tipos de etiqueta del 1 al 5; la mayoría de las tarjetas y stickers actuales usan el Tipo 2.
- NTAG213, NTAG215 y NTAG216 se diferencian sobre todo en memoria: 144, 504 y 888 bytes.
- Un enlace web cabe sin problema en un NTAG213.
- Más memoria solo importa si guardas los datos directamente en la etiqueta, como una vCard completa.
- Las tarjetas que abren un perfil digital solo necesitan un enlace, así que la memoria casi nunca limita.
:::

## Tipos de etiqueta del NFC Forum (1 al 5)

El NFC Forum, el grupo de la industria detrás de los estándares NFC, clasifica las etiquetas en **tipos** según su tecnología y sus comandos:

| Tipo NFC Forum | Basado en | Ejemplos comunes | Notas |
| --- | --- | --- | --- |
| Tipo 1 | Innovision Topaz | Etiquetas antiguas | Poco comunes hoy |
| Tipo 2 | NFC-A, ISO/IEC 14443A | NXP NTAG21x, MIFARE Ultralight | El más común en tarjetas y stickers |
| Tipo 3 | FeliCa | Sony FeliCa | Popular en Japón para transporte y pagos |
| Tipo 4 | ISO/IEC 14443 A/B | NXP DESFire, NTAG 424 DNA | Más memoria y mejores opciones de seguridad |
| Tipo 5 | ISO/IEC 15693 | NXP ICODE | Mayor alcance, usado en bibliotecas e industria |

Para la mayoría de los usos de consumo en EE. UU., incluidas las tarjetas de presentación NFC, trabajarás con **etiquetas Tipo 2**, normalmente de la familia NTAG21x de NXP.

## NTAG213 vs. NTAG215 vs. NTAG216

Estos tres chips comparten la misma tecnología base. La diferencia principal es la memoria de usuario:

| Chip | Memoria de usuario | Longitud aprox. de URL | Uso típico |
| --- | --- | --- | --- |
| NTAG213 | 144 bytes | Unos 130 caracteres | Enlaces web, enlaces de reseñas, pósters inteligentes |
| NTAG215 | 504 bytes | Unos 490 caracteres | Más datos, vCards pequeñas, figuras de videojuegos |
| NTAG216 | 888 bytes | Unos 850 caracteres | vCards completas, varios registros |

*Las cifras de caracteres son aproximadas. La capacidad exacta depende del tipo de registro y de cómo se codifique la URL.*

Los tres operan a 13.56 MHz, funcionan con iPhone y Android, admiten protección de escritura con contraseña y se pueden bloquear de forma permanente. El alcance de lectura depende más del tamaño de la antena que del chip.

## ¿Cuánta memoria necesitas en realidad?

Depende de lo que guardes en la etiqueta:

- **Un enlace a una página web o perfil digital:** el NTAG213 sobra. La mayoría de las URL tienen menos de 100 caracteres.
- **Un enlace de reseñas de Google:** el NTAG213 basta, sobre todo con los enlaces cortos de Google.
- **Una vCard completa guardada en el chip:** NTAG215 o NTAG216, según cuántos campos agregues.
- **Datos de acceso Wi-Fi:** normalmente caben en un NTAG213 o NTAG215.

Guardar un enlace casi siempre es la opción más inteligente. Una vCard en el chip queda congelada: si cambias de número, la tarjeta se vuelve obsoleta. Un enlace a un perfil se puede actualizar para siempre. Comparamos ambos enfoques en [vCard vs. perfil digital](@post:vcard).

[[cta]]

## ¿Y MIFARE Classic y otros chips?

También verás MIFARE Classic o MIFARE Ultralight. MIFARE Ultralight es pariente cercano de los NTAG. **MIFARE Classic**, común en credenciales y tarjetas de transporte antiguas, no es compatible con todos los celulares, así que es mala opción para etiquetas destinadas al público. Para tarjetas de presentación y de reseñas, quédate con NTAG21x.

Para necesidades de alta seguridad, como autenticar productos, chips como el **NTAG 424 DNA** generan un código único y firmado criptográficamente en cada toque, lo que vuelve mucho más difícil clonarlos.

## Tamaño, forma y colocación

Las etiquetas NFC vienen como stickers redondos, tarjetas, llaveros, pulseras e inlays para impresión. Una antena más grande suele dar una lectura más confiable y un poco más larga. Por eso las tarjetas de presentación del tamaño de una tarjeta de crédito leen tan bien: hay espacio para una antena generosa.

La ubicación también importa. Las superficies metálicas interfieren con el NFC, así que las etiquetas que irán sobre metal necesitan un respaldo antimetal (ferrita). Las tarjetas metálicas usan construcciones especiales por la misma razón, como explicamos en [cómo funciona el NFC en tarjetas metálicas](@post:metal-nfc).

## Escribir y bloquear etiquetas

Puedes escribir una etiqueta con apps gratuitas como NXP TagWriter o NFC Tools. Después puedes **bloquearla** para que nadie la sobrescriba. Esto es importante en etiquetas en lugares públicos, donde alguien podría reprogramarlas para apuntar a un enlace malicioso.

Si compras una tarjeta de presentación NFC lista, esto ya está resuelto. Con TapNoir, cada tarjeta se codifica y se prueba antes del envío, y apunta a tu perfil digital, que puedes editar cuando quieras en la plataforma sin tocar el chip.

## En resumen

Para casi cualquier uso de negocio, el NTAG213 es suficiente, porque lo más inteligente que puedes guardar en una etiqueta es un enlace. Elige NTAG215 o NTAG216 solo si necesitas guardar más datos directamente en el chip. Y, sobre todo, elige una solución que te permita actualizar lo que abre la etiqueta sin reemplazarla.

¿Quieres una tarjeta ya codificada, probada y conectada a un perfil editable? Mira la [tarjeta de presentación NFC de PVC](@classic), la [tarjeta NFC metálica](@metal) y la [tarjeta de reseñas de Google](@google).
---faq
Q: ¿Qué etiqueta NFC es mejor para una tarjeta de presentación?
A: Normalmente basta con un NTAG213, porque la tarjeta solo necesita guardar un enlace a un perfil digital. NTAG215 o NTAG216 ayudan solo si guardas una vCard completa en el chip.
Q: ¿Todos los celulares leen NTAG213, NTAG215 y NTAG216?
A: Sí. Son etiquetas Tipo 2 del NFC Forum y funcionan con iPhone y Android que tengan NFC.
Q: ¿Puedo reescribir una etiqueta NFC?
A: Sí, a menos que esté bloqueada. La mayoría de los chips NTAG se pueden reescribir miles de veces y también se pueden bloquear de forma permanente.
