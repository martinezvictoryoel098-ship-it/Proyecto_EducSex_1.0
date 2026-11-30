// =============================================
// SISTEMA DE REGISTRO E INICIO DE SESIÓN EDUSEX
// CON SUPABASE
// =============================================

document.addEventListener("DOMContentLoaded", function () {

    // Comprobar conexión
    if (!window.supabase || typeof supabaseClient === "undefined") {
        alert("No se pudo conectar con Supabase. Revisa supabase.js.");
        return;
    }

    // =============================================
    // REGISTRO
    // =============================================

    const formularioRegistro = document.getElementById("formRegistro");

    if (formularioRegistro) {

        const tipoCuenta = document.getElementById("tipoCuenta");

        const campoGrupo = document.getElementById("campoGrupo");
        const campoAsignatura = document.getElementById("campoAsignatura");
        const campoCargo = document.getElementById("campoCargo");

        const grupo = document.getElementById("grupo");
        const asignatura = document.getElementById("asignatura");
        const cargo = document.getElementById("cargo");

       
function actualizarCampos() {

    const tipo = document.getElementById("tipoCuenta").value;

    const campoGrupo = document.getElementById("campoGrupo");
    const campoAsignatura = document.getElementById("campoAsignatura");
    const campoCargo = document.getElementById("campoCargo");

    const grupo = document.getElementById("grupo");
    const asignatura = document.getElementById("asignatura");
    const cargo = document.getElementById("cargo");

    // SOLAMENTE LOS ESTUDIANTES INGRESAN GRUPO
    campoGrupo.style.display =
        tipo === "estudiante" ? "block" : "none";

    grupo.required = tipo === "estudiante";

    if (tipo !== "estudiante") {
        grupo.value = "";
    }

    // SOLAMENTE LOS DOCENTES INGRESAN ASIGNATURA
    campoAsignatura.style.display =
        tipo === "docente" ? "block" : "none";

    asignatura.required = tipo === "docente";

    if (tipo !== "docente") {
        asignatura.value = "";
    }

    // SOLAMENTE LOS ADMINISTRATIVOS INGRESAN CARGO
    campoCargo.style.display =
        tipo === "administrativo" ? "block" : "none";

    cargo.required = tipo === "administrativo";

    if (tipo !== "administrativo") {
        cargo.value = "";
    }
}


        tipoCuenta.addEventListener("change", actualizarCampos);
        actualizarCampos();

        formularioRegistro.addEventListener("submit", async function (evento) {

            evento.preventDefault();

            const tipo = tipoCuenta.value;

            const nombre = document.getElementById("nombreCompleto").value.trim();
            const apodo = document.getElementById("apodo").value.trim();
            const edad = Number(document.getElementById("edad").value);
            const correo = document.getElementById("correo").value.trim();
            const telefono = document.getElementById("telefono").value.trim();

            const password = document.getElementById("password").value;
            const confirmar = document.getElementById("confirmarPassword").value;

            if (!tipo) {
                alert("Selecciona tu tipo de usuario.");
                return;
            }

            // Por seguridad, el registro público solo crea estudiantes.
            

            if (!nombre || !apodo || !correo || !edad || !telefono) {
                alert("Completa todos los campos.");
                return;
            }

           // Validaciones según el tipo de usuario

if (tipo === "estudiante" && !grupo.value.trim()) {
    alert("Selecciona tu grupo.");
    return;
}

if (tipo === "docente" && !asignatura.value.trim()) {
    alert("Ingresa la materia que impartes.");
    return;
}

if (tipo === "administrativo" && !cargo.value.trim()) {
    alert("Ingresa tu cargo.");
    return;
}

            const expresionPassword =
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

            if (!expresionPassword.test(password)) {
                alert(
                    "La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un número y un símbolo."
                );
                return;
            }

            if (password !== confirmar) {
                alert("Las contraseñas no coinciden.");
                return;
            }

            try {

                const { data, error } = await supabaseClient.auth.signUp({

                    email: correo,
                    password: password,

                    options: {
    data: {
    nombre_completo: nombre,
    apodo: apodo,
    edad: String(edad),
    telefono: telefono,

    tipo_solicitado: tipo,

    grupo: tipo === "estudiante"
        ? document.getElementById("grupo").value.trim()
        : null,

    asignatura: tipo === "docente"
        ? document.getElementById("asignatura").value.trim()
        : null,

    cargo: tipo === "administrativo"
        ? document.getElementById("cargo").value.trim()
        : null
}
}

                });

                if (error) {
                    throw error;
                }

                alert(
                    "¡Registro realizado! Revisa tu correo para confirmar la cuenta si Supabase te lo solicita."
                );

                formularioRegistro.reset();
                actualizarCampos();

                window.location.href = "index.html";

            } catch (error) {

                console.error("Error en el registro:", error);

                alert("No se pudo registrar la cuenta: " + error.message);
            }

        });
    }

    // =============================================
    // INICIO DE SESIÓN
    // =============================================

    const formularioLogin = document.getElementById("formLogin");

    if (formularioLogin) {

        formularioLogin.addEventListener("submit", async function (evento) {

            evento.preventDefault();

            // El campo que antes se llamaba apodo ahora recibe el correo.
            const campoCorreo =
                document.getElementById("correo") ||
                document.getElementById("apodo");

            const correo = campoCorreo.value.trim();

            const password = document.getElementById("password").value;

            if (!correo || !password) {
                alert("Escribe tu correo y contraseña.");
                return;
            }

            try {

                // Verificar credenciales con Supabase Auth
                const { data, error } =
                    await supabaseClient.auth.signInWithPassword({

                        email: correo,
                        password: password

                    });

                if (error) {
                    throw error;
                }

                // Obtener perfil del usuario
                const { data: perfil, error: errorPerfil } =
                    await supabaseClient
                        .from("perfiles")
                        .select("*")
                        .eq("id", data.user.id)
                        .single();

                if (errorPerfil) {
                    throw errorPerfil;
                }

                // Información adicional según el tipo de cuenta
                let datoAdicional = "";

                if (perfil.tipo === "estudiante") {
                    datoAdicional = perfil.grupo || "";
                }

                if (perfil.tipo === "docente") {
                    datoAdicional = perfil.asignatura || "";
                }

                if (perfil.tipo === "administrativo") {
                    datoAdicional = perfil.cargo || "";
                }

                // Mantener el formato de sesión que usa el proyecto
                const sesion = {
                    id: perfil.id,
                    nombre: perfil.nombre_completo,
                    apodo: perfil.apodo,
                    tipo: perfil.tipo,
                    datoAdicional: datoAdicional
                };

                sessionStorage.setItem(
                    "sesionEducSex",
                    JSON.stringify(sesion)
                );

                alert(
                    "¡Bienvenido a EducSex, " +
                    perfil.nombre_completo +
                    "!"
                );

                window.location.href = "inicio.html";

            } catch (error) {

                console.error("Error al iniciar sesión:", error);

                alert("Error de inicio de sesión: " + error.message);
            }

        });
    }

});