// Espera a que el HTML esté completamente cargado.
document.addEventListener("DOMContentLoaded", function () {

    // CHATBOT EDUCATIVO: obtiene los elementos que necesita el chatbot.
    const formularioChat = document.getElementById("formChat"); // Busca el formulario del chat.
    const cajaChat = document.getElementById("chatCaja"); // Busca el área donde aparecen los mensajes.
    const entradaChat = document.getElementById("preguntaChat"); // Busca el campo donde se escribe la pregunta.

    // Solo ejecuta el chatbot si existen los tres elementos en el HTML.
    if (formularioChat && cajaChat && entradaChat) {

        // Detecta el envío del formulario.
        formularioChat.addEventListener("submit", function (evento) {
            evento.preventDefault(); // Evita que se recargue la página.

            const pregunta = entradaChat.value.trim(); // Lee el texto y elimina espacios de los extremos.

            if (pregunta === "") { // Comprueba si no se escribió nada.
                return; // Termina la función si el campo está vacío.
            }

            agregarMensaje("usuario", "Tú: " + pregunta); // Muestra la pregunta de la persona.
            const respuesta = obtenerRespuesta(pregunta); // Busca una respuesta para la pregunta.
            agregarMensaje("bot", "EducSex: " + respuesta); // Muestra la respuesta del chatbot.

            entradaChat.value = ""; // Limpia el campo de texto.
            entradaChat.focus(); // Deja el cursor listo para escribir otra pregunta.
        });

        // Función que crea y agrega un mensaje a la conversación.
        function agregarMensaje(tipo, texto) {
            const mensaje = document.createElement("div"); // Crea un elemento div nuevo.
            mensaje.className = "mensaje " + tipo; // Asigna las clases para aplicar estilos CSS.
            mensaje.textContent = texto; // Coloca el contenido como texto, no como HTML.
            cajaChat.appendChild(mensaje); // Agrega el mensaje al final de la conversación.
            cajaChat.scrollTop = cajaChat.scrollHeight; // Desplaza el chat hasta el mensaje más reciente.
        }

        // Función que elige una respuesta a partir del texto recibido.
        function obtenerRespuesta(texto) {
            const pregunta = texto.toLowerCase() // Convierte todo el texto a minúsculas.
                .normalize("NFD") // Separa las letras de sus marcas de acento.
                .replace(/[\u0300-\u036f]/g, ""); // Elimina las marcas de acento para comparar palabras.

            // Si contiene un saludo, devuelve el mensaje de bienvenida.
            if (
                pregunta.includes("hola") || // Comprueba si aparece "hola".
                pregunta.includes("buenos dias") || // Comprueba si aparece "buenos dias".
                pregunta.includes("buenas tardes") // Comprueba si aparece "buenas tardes".
            ) {
                return "¡Hola! Bienvenido a EducSex. Puedo ofrecerte información general sobre prevención, anticonceptivos, consentimiento y salud sexual."; // Respuesta de bienvenida.
            }

            // Detecta preguntas sobre embarazo adolescente.
            if (
                pregunta.includes("embarazo") || // Busca la palabra "embarazo".
                pregunta.includes("adolescente") // Busca la palabra "adolescente".
            ) {
                return "El embarazo adolescente puede presentar retos personales, familiares y educativos. La educación sexual, la orientación profesional y el acceso a anticonceptivos ayudan a tomar decisiones informadas. Consulta la sección ¿Qué es? de esta página."; // Respuesta sobre embarazo adolescente.
            }

            // Detecta preguntas sobre métodos anticonceptivos.
            if (
                pregunta.includes("metodo") || // Busca "metodo".
                pregunta.includes("anticonceptivo") || // Busca "anticonceptivo".
                pregunta.includes("condon") || // Busca "condon".
                pregunta.includes("preservativo") || // Busca "preservativo".
                pregunta.includes("pildora") || // Busca "pildora".
                pregunta.includes("implante") || // Busca "implante".
                pregunta.includes("diu") // Busca "diu".
            ) {
                return "Existen métodos de barrera, hormonales y dispositivos intrauterinos. El preservativo también ayuda a reducir el riesgo de muchas infecciones de transmisión sexual. Revisa la sección Métodos y consulta a personal de salud para elegir una opción adecuada."; // Respuesta sobre anticonceptivos.
            }

            // Detecta dudas sobre consentimiento, presión u obligación.
            if (
                pregunta.includes("consentimiento") || // Busca "consentimiento".
                pregunta.includes("presion") || // Busca "presion".
                pregunta.includes("violencia") || // Busca "violencia".
                pregunta.includes("obligar") // Busca "obligar".
            ) {
                return "El consentimiento debe ser libre, informado y sin presión. Tienes derecho a expresar tus límites. Si alguien te presiona o te hace sentir inseguridad, busca apoyo de una persona adulta de confianza o de un profesional."; // Respuesta sobre consentimiento y apoyo.
            }

            // Detecta preguntas sobre infecciones de transmisión sexual.
            if (
                pregunta.includes("infeccion") || // Busca "infeccion".
                pregunta.includes("sexual") || // Busca "sexual".
                pregunta.includes("its") // Busca la sigla "its".
            ) {
                return "Algunas infecciones de transmisión sexual pueden no presentar síntomas. El preservativo ayuda a reducir el riesgo de muchas de ellas. Un centro de salud puede ofrecerte orientación, pruebas y atención."; // Respuesta sobre ITS.
            }

            // Detecta preguntas para encontrar centros de salud o ubicaciones.
            if (
                pregunta.includes("centro de salud") || // Busca "centro de salud".
                pregunta.includes("hospital") || // Busca "hospital".
                pregunta.includes("villa victoria") || // Busca "villa victoria".
                pregunta.includes("direccion") || // Busca "direccion".
                pregunta.includes("ubicacion") // Busca "ubicacion".
            ) {
                return "Entra en la sección Campaña para consultar los enlaces de ubicación de centros de salud en Villa Victoria, Estado de México. Confirma directamente los horarios y servicios antes de acudir."; // Indica dónde consultar las ubicaciones.
            }

            // Detecta preguntas relacionadas con la prevención.
            if (
                pregunta.includes("prevenir") || // Busca "prevenir".
                pregunta.includes("prevencion") // Busca "prevencion".
            ) {
                return "La prevención incluye educación sexual, consentimiento, información confiable y acceso a métodos anticonceptivos. Consulta las secciones Métodos y Campaña para conocer más."; // Respuesta sobre prevención.
            }

            // Detecta un mensaje de agradecimiento.
            if (
                pregunta.includes("gracias") // Busca la palabra "gracias".
            ) {
                return "¡De nada! Recuerda que puedes consultar las secciones del sitio para aprender más."; // Respuesta de cortesía.
            }

            // Si no coincide con ninguna condición, muestra una respuesta general.
            return "No tengo una respuesta específica para esa pregunta. Consulta las secciones de EducSex o pide orientación a personal de salud. Este chatbot es informativo y no sustituye una consulta profesional.";
        } // Cierra la función obtenerRespuesta.
    } // Cierra la comprobación de los elementos del chatbot.


    // CUESTIONARIO DE 10 PREGUNTAS: busca los elementos del cuestionario.
    const formularioQuiz = document.getElementById("formQuiz"); // Busca el formulario de preguntas.
    const resultadoQuiz = document.getElementById("resultadoQuiz"); // Busca el espacio para mostrar la calificación.

    // Continúa solamente si el formulario y el resultado existen.
    if (formularioQuiz && resultadoQuiz) {

        // Guarda las respuestas correctas. Cada letra debe coincidir con el value de los inputs HTML.
        const respuestasCorrectas = {
            p1: "a", // Respuesta correcta de la pregunta 1.
            p2: "b", // Respuesta correcta de la pregunta 2.
            p3: "a", // Respuesta correcta de la pregunta 3.
            p4: "b", // Respuesta correcta de la pregunta 4.
            p5: "b", // Respuesta correcta de la pregunta 5.
            p6: "a", // Respuesta correcta de la pregunta 6.
            p7: "b", // Respuesta correcta de la pregunta 7.
            p8: "a", // Respuesta correcta de la pregunta 8.
            p9: "b", // Respuesta correcta de la pregunta 9.
            p10: "c" // Respuesta correcta de la pregunta 10.
        }; // Cierra el objeto de respuestas correctas.

        // Detecta el envío del cuestionario.
        formularioQuiz.addEventListener("submit", function (evento) {
            evento.preventDefault(); // Evita que la página se recargue al enviar el formulario.

            let puntos = 0; // Inicializa en cero el contador de respuestas correctas.
            const totalPreguntas = Object.keys(respuestasCorrectas).length; // Cuenta las propiedades del objeto: son las preguntas.

            // Recorre cada pregunta guardada en respuestasCorrectas.
            for (const pregunta in respuestasCorrectas) {
                // Busca dentro del formulario la opción marcada para esa pregunta.
                const seleccionada = formularioQuiz.querySelector(
                    'input[name="' + pregunta + '"]:checked' // Busca el input con ese name que esté seleccionado.
                );

                // Comprueba que haya una respuesta marcada y que su value sea el correcto.
                if (
                    seleccionada && // Confirma que sí se seleccionó una opción.
                    seleccionada.value === respuestasCorrectas[pregunta] // Compara la opción con la respuesta correcta.
                ) {
                    puntos++; // Suma un punto si la respuesta es correcta.
                }
            } // Termina el recorrido de las preguntas.

            // Calcula el porcentaje de aciertos y redondea el resultado.
            const porcentaje = Math.round(
                (puntos / totalPreguntas) * 100 // Divide los aciertos entre el total y multiplica por 100.
            );

            let mensaje; // Declara la variable que guardará la retroalimentación.

            if (porcentaje >= 90) { // Si obtuvo 90 % o más...
                mensaje = "¡Excelente! Comprendes muy bien los temas."; // ...muestra este mensaje.
            } else if (porcentaje >= 70) { // Si obtuvo entre 70 % y menos de 90 %...
                mensaje = "¡Muy bien! Sigue aprendiendo y repasando."; // ...muestra este mensaje.
            } else if (porcentaje >= 50) { // Si obtuvo entre 50 % y menos de 70 %...
                mensaje = "Buen esfuerzo. Te recomendamos revisar las secciones del sitio."; // ...muestra este mensaje.
            } else { // Si obtuvo menos de 50 %...
                mensaje = "Te invitamos a estudiar los contenidos y volver a intentarlo."; // ...muestra este mensaje.
            } // Cierra las condiciones del mensaje.

            // Muestra aciertos, total de preguntas, porcentaje y mensaje final.
            resultadoQuiz.textContent =
                "Resultado: " + puntos + " de " + totalPreguntas +
                " respuestas correctas (" + porcentaje + "%). " + mensaje;
        }); // Cierra el evento submit del cuestionario.

        // Detecta cuando se reinicia el formulario.
        formularioQuiz.addEventListener("reset", function () {
            resultadoQuiz.textContent = ""; // Borra el resultado mostrado anteriormente.
        }); // Cierra el evento reset.
    } // Cierra la comprobación del formulario del cuestionario.

}); // Cierra DOMContentLoaded y la función que se ejecuta cuando carga el documento.


<!-- IMPORTANTE: <script> es una etiqueta HTML, por eso este bloque va dentro del archivo HTML.
     Si el código se guarda en un archivo .js separado, elimina las etiquetas <script> y </script>. -->
<script>

// Busca el contenedor que funcionará como visor de imagen ampliada.
const visor = document.getElementById("visorImagen");

// Busca la etiqueta img que mostrará la imagen ampliada.
const imagenAmpliada = document.getElementById("imagenAmpliada");

// Busca el botón X para cerrar el visor.
const cerrarVisor = document.getElementById("cerrarVisor");

// Selecciona todas las imágenes que estén dentro de un elemento con clase "card".
document.querySelectorAll(".card img").forEach(function(imagen) {

    // Agrega un evento de clic a cada imagen seleccionada.
    imagen.addEventListener("click", function() {

        imagenAmpliada.src = imagen.src; // Copia al visor la dirección de la imagen pulsada.
        imagenAmpliada.alt = imagen.alt; // Copia el texto alternativo de la imagen original.
        visor.style.display = "flex"; // Muestra el visor; flex permite centrar su contenido con CSS.
    }); // Cierra el evento de clic de cada imagen.
}); // Termina el recorrido de todas las imágenes.

// Al pulsar el botón X, cierra el visor.
cerrarVisor.addEventListener("click", function() {
    visor.style.display = "none"; // Oculta el visor.
    imagenAmpliada.src = ""; // Limpia la imagen ampliada.
}); // Cierra el evento del botón X.

// Permite cerrar el visor haciendo clic en el fondo oscuro.
visor.addEventListener("click", function(evento) {
    if (evento.target === visor) { // Comprueba que el clic sea en el fondo, no en la imagen.
        visor.style.display = "none"; // Oculta el visor.
        imagenAmpliada.src = ""; // Limpia la imagen ampliada.
    } // Cierra la condición.
}); // Cierra el evento de clic en el fondo.

// Permite cerrar el visor con la tecla Escape.
document.addEventListener("keydown", function(evento) {
    if (evento.key === "Escape") { // Comprueba si la tecla presionada fue Escape.
        visor.style.display = "none"; // Oculta el visor.
        imagenAmpliada.src = ""; // Limpia la imagen ampliada.
    } // Cierra la condición.
}); // Cierra el evento de teclado.

</script> <!-- Cierra la etiqueta HTML script. -->
