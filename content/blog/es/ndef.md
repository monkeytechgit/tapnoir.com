title: ¿Qué es NDEF? El formato de datos detrás de cada toque NFC
seoTitle: ¿Qué es NDEF? El formato de datos NFC explicado
description: ¿Qué es NDEF? Descubre cómo el formato NFC Data Exchange Format guarda enlaces, texto y contactos en etiquetas NFC, por qué importa y cómo escribirlo.
imageAlt: Líneas de código en la pantalla de una computadora
keywords: qué es NDEF, NFC Data Exchange Format, registro NDEF, NDEF URI, escribir etiqueta NFC
---
Cuando tocas una tarjeta NFC y se abre una página web, tu celular tiene que entender lo que dice la etiqueta. ¿Es un enlace? ¿Un número de teléfono? ¿Texto? La respuesta viene de un formato pequeño y estandarizado llamado **NDEF**, siglas de *NFC Data Exchange Format* (formato de intercambio de datos NFC).

Nunca ves el NDEF, pero es la razón por la que una etiqueta escrita en un dispositivo funciona en casi cualquier otro. Así funciona y por eso importa para todo lo que pongas en una etiqueta, incluida tu tarjeta de presentación.

:::takeaways
- NDEF es el formato estándar de datos para etiquetas NFC, definido por el NFC Forum.
- Un mensaje NDEF contiene uno o más registros, cada uno con un tipo y un contenido.
- Los tipos comunes incluyen URI (enlaces), texto, smart posters y tipos MIME como las vCards.
- iPhone y Android leen NDEF de forma nativa, así que una etiqueta bien codificada no necesita app.
- Para tarjetas de presentación, un solo registro URI que apunte a tu perfil es la opción más confiable.
:::

## NDEF en una frase

NDEF es un “sobre” ligero que le dice al celular **qué tipo de datos hay en una etiqueta NFC y cómo manejarlos**. Lo definió el NFC Forum para que etiquetas, celulares y lectores de distintos fabricantes hablen el mismo idioma.

## Mensajes y registros

Los datos NDEF se organizan como un **mensaje** formado por uno o más **registros**. Cada registro tiene:

- **Un tipo:** qué son los datos, por ejemplo una URI o texto.
- **Un contenido (payload):** los datos en sí, como `https://example.com`.
- **Banderas y campos de longitud:** pequeños datos que indican al lector dónde empieza y termina el registro.

La mayoría de las etiquetas llevan un solo registro. Una tarjeta de presentación, por ejemplo, suele tener un registro URI con la dirección de un perfil digital.

## Tipos de registro NDEF comunes

| Tipo de registro | Qué guarda | Qué hace el celular |
| --- | --- | --- |
| URI | Una dirección web, un teléfono o un correo | Abre el navegador, el marcador o el correo |
| Texto | Texto con código de idioma | Muestra el texto (el soporte varía) |
| Smart Poster | Una URI con título y acción opcional | Abre el enlace con contexto adicional |
| MIME (vCard) | Una tarjeta de contacto en formato vCard | Ofrece guardar el contacto (el soporte varía) |
| Wi-Fi (MIME) | Nombre de red y contraseña | Ofrece conectarse a la red en Android |
| Android Application Record | Un nombre de paquete | Abre o instala una app específica de Android |

## Por qué las URI ocupan tan poco

El NDEF ahorra espacio con un truco ingenioso: los prefijos comunes como `https://www.` o `https://` se guardan como un solo byte. Así, un enlace como `https://example.com/tunombre` ocupa muy poca memoria. Por eso incluso el chip común más pequeño, el NTAG213 de 144 bytes, guarda sin problema el enlace de una tarjeta de presentación. Conoce más sobre capacidad en [tipos de etiquetas NFC](@post:nfc-tag-types).

[[cta]]

## NDEF en iPhone vs. Android

Ambas plataformas leen NDEF sin app, pero manejan algunos tipos de registro de forma distinta:

- **Los enlaces (registros URI)** funcionan de forma confiable en ambos. El celular muestra una notificación o abre el navegador.
- **Los registros vCard** son inconsistentes. Algunos celulares ofrecen guardar el contacto; otros los ignoran o piden una app.
- **Los registros Wi-Fi** funcionan en Android, pero el iPhone no los maneja automáticamente.
- **El texto plano** muchas veces se ignora o se muestra sin una acción útil.

Esta es la razón práctica por la que las tarjetas de presentación NFC deben usar un **registro URI que apunte a un perfil web**. Es el tipo de registro con el comportamiento más consistente en cualquier celular moderno. Desde el perfil, la persona puede guardar tu contacto con una descarga vCard correcta, que funciona en todos lados. Comparamos ambos enfoques en [vCard vs. perfil digital](@post:vcard).

## Cómo escribir una etiqueta NDEF

Si quieres experimentar con etiquetas en blanco:

1. Instala una app gratuita como **NXP TagWriter** o **NFC Tools** en Android o iPhone.
2. Elige “Escribir” y selecciona un tipo de registro, normalmente **URL/URI**.
3. Escribe el enlace y acerca la etiqueta en blanco al celular.
4. Opcionalmente, **bloquea** la etiqueta para que nadie la sobrescriba.

Bloquear es muy importante en etiquetas colocadas en lugares públicos. Cualquiera con un celular puede reescribir una etiqueta sin bloquear, y así es como los estafadores cambian enlaces legítimos por maliciosos.

## Errores comunes con NDEF

- **Guardar todo en la etiqueta.** Los datos del chip no se pueden actualizar sin reescribirlo.
- **Usar tipos de registro no compatibles** que funcionan en un celular pero no en otro.
- **Dejar etiquetas sin bloquear** en lugares públicos.
- **URL de rastreo larguísimas** que desperdician memoria y se ven sospechosas en la vista previa.

## Cómo codifica TapNoir sus tarjetas

Cada tarjeta TapNoir se codifica con un único registro URI limpio que apunta a tu perfil digital y se prueba antes del envío. Como el registro nunca necesita cambiar, el chip se puede bloquear. Todo lo que sí cambia, como tu puesto, tu teléfono, tus enlaces y tu foto, vive en tu perfil, y puedes editarlo cuando quieras desde la [plataforma TapNoir](@platform).

## En resumen

El NDEF es el estándar invisible que vuelve universales a las etiquetas NFC. Para cualquiera que comparte información con el público, la lección es simple: usa un enlace bien formado, bloquea la etiqueta y guarda todo lo demás en una página editable.

Consigue una tarjeta bien codificada desde el primer día: la [tarjeta de presentación NFC de PVC](@classic), la [tarjeta NFC metálica](@metal) o la [tarjeta de reseñas de Google](@google), todas con envío gratis en todo EE. UU.
---faq
Q: ¿Qué significa NDEF?
A: NDEF significa NFC Data Exchange Format, un estándar del NFC Forum para guardar datos como enlaces y texto en etiquetas NFC.
Q: ¿Necesito una app para leer etiquetas NDEF?
A: No. Los iPhone y Android modernos leen los registros de enlace NDEF de forma nativa y los abren en el navegador.
Q: ¿Una etiqueta NDEF puede guardar una tarjeta de contacto?
A: Sí, con un registro vCard, pero el soporte varía entre celulares. Un enlace a un perfil con botón para guardar el contacto es más confiable.
