title: ¿Qué es un chip NFC? Cómo funciona la pequeña etiqueta de las tarjetas inteligentes
seoTitle: ¿Qué es un chip NFC? Cómo funcionan las etiquetas
description: ¿Qué es un chip NFC, qué guarda y cómo funciona sin batería? Conoce sus antenas, su memoria, los chips NTAG y su uso en tarjetas de presentación NFC.
imageAlt: Primer plano de una etiqueta RFID/NFC con su chip y antena en espiral
keywords: qué es un chip NFC, etiqueta NFC, antena NFC, NTAG213, chip NFC pasivo
---
Un chip NFC es una de las piezas de tecnología más pequeñas que llevarás contigo. Muchas veces es más delgado que un grano de arroz, no necesita batería y puede vivir años dentro de una tarjeta de plástico, una tarjeta metálica, un sticker o la etiqueta de un producto. Aun así, con un solo toque puede pedirle a un celular que abra una página web, conecte una bocina o muestre tus datos de contacto.

Esta guía explica qué es un chip NFC, qué tiene por dentro, cuánto puede guardar y por qué es el corazón de toda tarjeta de presentación NFC.

:::takeaways
- Un chip NFC es un circuito integrado diminuto conectado a una antena en forma de bobina.
- Los chips pasivos obtienen toda su energía del campo magnético del celular durante el toque.
- Chips comunes como el NTAG213 guardan 144 bytes de datos, suficientes para un enlace web.
- El chip casi nunca falla; la mayoría de los problemas vienen de una antena dañada o mal colocada.
- Las tarjetas de presentación NFC usan el chip para guardar un enlace a un perfil digital editable.
:::

## Las dos partes de toda etiqueta NFC

Cuando la gente dice “chip NFC”, normalmente se refiere a una **etiqueta NFC** o **inlay**, que tiene dos partes:

1. **El chip (circuito integrado):** una pieza microscópica de silicio con la memoria y la lógica necesarias para comunicarse con un lector.
2. **La antena:** una bobina plana de cobre o aluminio alrededor del chip. Capta la energía del celular y transporta la señal de radio.

La antena es mucho más grande que el chip. En una tarjeta de presentación suele recorrer una buena parte de la tarjeta, por eso doblar o perforar esa zona puede dejarla sin funcionar.

## Cómo funciona un chip NFC sin batería

La mayoría de los chips NFC son **pasivos**: no tienen fuente de energía propia. Cuando un celular se acerca a pocos centímetros, su antena NFC genera un campo magnético a 13.56 MHz. Ese campo induce una pequeña corriente en la bobina de la etiqueta, un principio llamado acoplamiento inductivo, y esa corriente despierta al chip.

Ya encendido, el chip responde modulando el campo; en otras palabras, le “contesta” al celular con los datos guardados en su memoria. El celular decodifica la respuesta y actúa. Cuando el celular se aleja, el chip vuelve a dormir. Nada que cargar, nada que reemplazar.

:::stat
Alcance típico de lectura NFC: **hasta unos 4 cm**. Frecuencia de operación: **13.56 MHz**. Fuente de energía: **el campo del lector**.
:::

## ¿Cuántos datos puede guardar un chip NFC?

No muchos, y está bien así. Las etiquetas NFC están hechas para guardar instrucciones pequeñas, no archivos. Estos son los chips más comunes de la familia NTAG de NXP, usados en la mayoría de las tarjetas y stickers NFC:

| Chip | Memoria de usuario | Uso típico |
| --- | --- | --- |
| NTAG213 | 144 bytes | Un enlace web, un texto corto, el acceso a una red Wi-Fi |
| NTAG215 | 504 bytes | Enlaces más largos, vCards pequeñas, figuras de videojuegos |
| NTAG216 | 888 bytes | Una vCard completa con varios campos |

Un enlace típico ocupa apenas unas decenas de bytes, así que incluso el chip más pequeño guarda sin problema el enlace a un perfil digital completo con tu foto, tus redes y tu calendario. Por eso las tarjetas de presentación NFC inteligentes guardan un enlace en lugar de intentar meter todo tu contacto en el chip. Conoce más en nuestra guía de [tipos de etiquetas NFC](@post:nfc-tag-types).

## ¿En qué formato se guardan los datos?

Los chips NFC guardan los datos en un formato estándar llamado **NDEF** (*NFC Data Exchange Format*). El NDEF le indica al celular qué tipo de información está leyendo: un enlace, texto, un número de teléfono o una tarjeta de contacto. Como iPhone y Android entienden NDEF, una etiqueta bien codificada funciona en ambos sin necesidad de app. Lo explicamos en [¿qué es NDEF?](@post:ndef)

[[cta]]

## ¿Se puede reescribir o bloquear un chip NFC?

La mayoría de los chips NFC se pueden escribir muchas veces, a menudo decenas de miles de ciclos, y también se pueden **bloquear de forma permanente** para que nadie cambie los datos. Algunos permiten además proteger la escritura con contraseña.

Esto es importante en las tarjetas de presentación. Si el chip guarda tu número directamente y cambias de trabajo, necesitarías una tarjeta nueva. Si el chip guarda un enlace a tu perfil, el enlace nunca tiene que cambiar: actualizas el perfil. Con TapNoir, el chip siempre apunta a tu perfil, y editas tus datos en la plataforma web cada vez que algo cambia.

## ¿Cuánto dura un chip NFC?

Los fabricantes suelen garantizar alrededor de **10 años de retención de datos** para los chips NTAG. En el uso diario, el chip casi nunca es el punto débil. Las tarjetas suelen dejar de funcionar porque la antena se fracturó, la tarjeta se dobló con fuerza o se perforó para un cordón justo sobre la bobina. Consulta [cuánto dura una tarjeta NFC](@post:nfc-lifespan) para ver consejos de cuidado.

## Chips NFC en tarjetas metálicas

El metal bloquea las señales de radio, así que colocar un chip NFC en una tarjeta metálica requiere ingeniería especial. Las tarjetas NFC metálicas usan diseños con una ventana o blindaje de ferrita para que la señal llegue al celular. Funcionan, pero normalmente hay que tocar una zona específica, marcada con el ícono NFC. Lee [cómo funciona el NFC en tarjetas metálicas](@post:metal-nfc) para conocer los detalles.

## ¿Un chip NFC sirve para rastrear?

No. Un chip NFC pasivo no tiene batería, ni GPS, ni forma de transmitir por sí mismo. Solo responde cuando un lector está a pocos centímetros. No puede reportar tu ubicación ni escuchar nada. Respondemos esta duda común en [¿las tarjetas NFC te rastrean?](@post:nfc-tracking)

## En resumen

Un chip NFC es un circuito diminuto y sin batería, con una antena que despierta cuando un celular se acerca, comparte un pequeño dato y vuelve a dormir. Su poder está en la sencillez: guarda un enlace, y ese enlace puede abrir lo que quieras, desde un formulario de reseñas hasta una tarjeta de presentación digital completa.

Si quieres verlo en acción, explora la [tarjeta de presentación NFC de PVC](@classic) para el networking diario o la [tarjeta NFC metálica](@metal) para una primera impresión premium. Ambas incluyen perfil digital editable y envío gratis en todo EE. UU.
---faq
Q: ¿Un chip NFC tiene batería?
A: Los chips NFC pasivos, como los de las tarjetas de presentación y los stickers, no tienen batería. Se alimentan del campo magnético del celular que los toca.
Q: ¿Puedo ver el chip NFC de mi tarjeta?
A: Normalmente no. El chip y la antena van laminados entre capas de PVC o integrados detrás del acabado de una tarjeta metálica, así que se ve como una tarjeta normal.
Q: ¿Alguien puede copiar mi chip NFC?
A: Cualquiera que toque una etiqueta sencilla puede leer su enlace, y ese es justamente el propósito de una tarjeta de presentación. Las tarjetas de pago y credenciales usan chips cifrados mucho más difíciles de clonar.
