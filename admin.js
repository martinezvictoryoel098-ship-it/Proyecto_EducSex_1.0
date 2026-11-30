
// =======================================
// PANEL DE ADMINISTRACIÓN EDUCSEX
// CONECTADO A SUPABASE
// =======================================

let usuarioAdministrador = null;
let perfilAdministrador = null;

// =======================================
// COMPROBAR PERMISOS
// =======================================

async function verificarAdministrador() {

    const { data: sesionData, error: errorSesion } =
        await supabaseClient.auth.getSession();

    if (errorSesion || !sesionData.session) {
        alert("Debes iniciar sesión.");
        window.location.href = "index.html";
        return false;
    }

    const { data: usuarioData, error: errorUsuario } =
        await supabaseClient.auth.getUser();

    if (errorUsuario || !usuarioData.user) {
        alert("No se pudo verificar tu cuenta.");
        window.location.href = "index.html";
        return false;
    }

    usuarioAdministrador = usuarioData.user;

    const { data: perfil, error: errorPerfil } =
        await supabaseClient
            .from("perfiles")
            .select("*")
            .eq("id", usuarioAdministrador.id)
            .single();

    if (errorPerfil || !perfil) {
        alert("No se encontró tu perfil.");
        window.location.href = "index.html";
        return false;
    }

    if (perfil.tipo !== "administrativo") {
        alert("No tienes permisos para entrar al panel.");
        window.location.href = "inicio.html";
        return false;
    }

    perfilAdministrador = perfil;

    const nombre = document.getElementById("nombreAdministrador");

    if (nombre) {
        nombre.textContent =
            "Sesión iniciada como: " +
            (perfil.nombre_completo || perfil.apodo);
    }

    return true;
}

// =======================================
// MOSTRAR USUARIOS
// =======================================

async function mostrarUsuarios(filtro = "") {

    const tabla = document.getElementById("tablaUsuarios");
    const mensaje = document.getElementById("mensajeVacio");

    if (!tabla) return;

    tabla.innerHTML = "";

    const { data: usuarios, error } = await supabaseClient
        .from("perfiles")
        .select("*")
        .order("created_at", { ascending: false });

  

    const texto = filtro.toLowerCase();

    const resultados = (usuarios || []).filter(usuario => {
        return (
            String(usuario.nombre_completo || "").toLowerCase().includes(texto) ||
            String(usuario.apodo || "").toLowerCase().includes(texto) ||
            String(usuario.correo || "").toLowerCase().includes(texto) ||
            String(usuario.tipo || "").toLowerCase().includes(texto)
        );
    });

    if (mensaje) {
        mensaje.style.display =
            resultados.length === 0 ? "block" : "none";
    }

    resultados.forEach(usuario => {

        const fila = document.createElement("tr");

        const datos = [
            usuario.nombre_completo || "",
            usuario.apodo || "",
            usuario.correo || "",
            usuario.tipo || "estudiante",
            "Registrado"
        ];

        datos.forEach((dato, posicion) => {
            const celda = document.createElement("td");
            celda.textContent = dato;

            if (posicion === 4) {
                celda.className = "estado-activo";
            }

            fila.appendChild(celda);
        });

        const acciones = document.createElement("td");

        const botonEditar = document.createElement("button");
        botonEditar.textContent = "Editar";
        botonEditar.className = "btn-editar";
        botonEditar.addEventListener("click", () => {
            editarUsuario(usuario.id);
        });

        acciones.appendChild(botonEditar);
        fila.appendChild(acciones);
        tabla.appendChild(fila);
    });

    actualizarEstadisticas(usuarios);
}

// =======================================
// EDITAR USUARIO
// =======================================

async function editarUsuario(id) {

    const { data: usuario, error } = await supabaseClient
        .from("perfiles")
        .select("*")
        .eq("id", id)
        .single();

    if (error || !usuario) {
        alert("No se encontró el usuario.");
        return;
    }

    const nombre = prompt(
        "Nombre completo:",
        usuario.nombre_completo || ""
    );

    if (nombre === null) return;

    const apodo = prompt(
        "Apodo:",
        usuario.apodo || ""
    );

    if (apodo === null) return;

    const tipo = prompt(
        "Tipo: estudiante, docente o administrativo",
        usuario.tipo
    );

    if (tipo === null) return;

    const tipoNormalizado = tipo.trim().toLowerCase();

    if (!["estudiante", "docente", "administrativo"].includes(tipoNormalizado)) {
        alert("El tipo de cuenta no es válido.");
        return;
    }

    const cambios = {
        nombre_completo: nombre.trim(),
        apodo: apodo.trim(),
        tipo: tipoNormalizado
    };

    if (tipoNormalizado === "docente") {
        const asignatura = prompt(
            "Asignatura:",
            usuario.asignatura || ""
        );

        if (asignatura === null) return;

        cambios.asignatura = asignatura.trim();
        cambios.cargo = null;
    } else if (tipoNormalizado === "administrativo") {
        const cargo = prompt(
            "Cargo:",
            usuario.cargo || ""
        );

        if (cargo === null) return;

        cambios.cargo = cargo.trim();
        cambios.asignatura = null;
    } else {
        cambios.asignatura = null;
        cambios.cargo = null;
    }

    const { error: errorActualizacion } = await supabaseClient
        .from("perfiles")
        .update(cambios)
        .eq("id", id);

    if (errorActualizacion) {
        alert("No se pudo actualizar: " + errorActualizacion.message);
        return;
    }

    alert("Usuario actualizado correctamente.");
    await mostrarUsuarios(
        document.getElementById("buscarUsuario")?.value || ""
    );
}

// =======================================
// MOSTRAR SOLICITUDES PENDIENTES
// =======================================

async function cargarSolicitudes() {

    const tabla = document.getElementById("tablaSolicitudes");
    const mensaje = document.getElementById("mensajeSolicitudesVacio");

    if (!tabla) return;

    tabla.innerHTML = "";

    const { data: solicitudes, error } = await supabaseClient
        .from("solicitudes_cuentas")
        .select(`
            id,
            usuario_id,
            tipo_solicitado,
            asignatura,
            cargo,
            estado,
            created_at,
            perfiles!solicitudes_cuentas_usuario_id_fkey (
                nombre_completo,
                apodo,
                correo
            )
        `)
        .eq("estado", "pendiente")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error al cargar solicitudes:", error);
        alert("No se pudieron cargar las solicitudes: " + error.message);
        return;
    }

    if (mensaje) {
        mensaje.style.display =
            solicitudes.length === 0 ? "block" : "none";
    }

    solicitudes.forEach(solicitud => {

        const perfil = solicitud.perfiles || {};

        const fila = document.createElement("tr");

        const datos = [
            perfil.nombre_completo || "Sin nombre",
            perfil.apodo || "",
            perfil.correo || "",
            solicitud.tipo_solicitado,
            solicitud.tipo_solicitado === "docente"
                ? solicitud.asignatura || "No indicada"
                : solicitud.cargo || "No indicado",
            new Date(solicitud.created_at).toLocaleDateString("es-MX")
        ];

        datos.forEach(dato => {
            const celda = document.createElement("td");
            celda.textContent = dato;
            fila.appendChild(celda);
        });

        const acciones = document.createElement("td");

        const botonAprobar = document.createElement("button");
        botonAprobar.textContent = "Aprobar";
        botonAprobar.className = "btn-editar";
        botonAprobar.addEventListener("click", () => {
            aprobarSolicitud(solicitud.id);
        });

        const botonRechazar = document.createElement("button");
        botonRechazar.textContent = "Rechazar";
        botonRechazar.className = "btn-eliminar";
        botonRechazar.addEventListener("click", () => {
            rechazarSolicitud(solicitud.id);
        });

        acciones.appendChild(botonAprobar);
        acciones.appendChild(botonRechazar);

        fila.appendChild(acciones);
        tabla.appendChild(fila);
    });
}

// =======================================
// APROBAR SOLICITUD
// =======================================

async function aprobarSolicitud(id) {

    if (!confirm("¿Deseas aprobar esta solicitud?")) return;

    const { error } = await supabaseClient.rpc(
        "aprobar_solicitud_cuenta",
        { p_solicitud_id: id }
    );

    if (error) {
        alert("No se pudo aprobar: " + error.message);
        return;
    }

    alert("Solicitud aprobada correctamente.");

    await cargarSolicitudes();
    await mostrarUsuarios();
}

// =======================================
// RECHAZAR SOLICITUD
// =======================================

async function rechazarSolicitud(id) {

    if (!confirm("¿Deseas rechazar esta solicitud?")) return;

    const { error } = await supabaseClient.rpc(
        "rechazar_solicitud_cuenta",
        { p_solicitud_id: id }
    );

    if (error) {
        alert("No se pudo rechazar: " + error.message);
        return;
    }

    alert("Solicitud rechazada.");

    await cargarSolicitudes();
    await actualizarEstadisticas();
}

// =======================================
// ESTADÍSTICAS
// =======================================

async function actualizarEstadisticas(usuarios = null) {

    if (!usuarios) {
        const { data, error } = await supabaseClient
            .from("perfiles")
            .select("*");

        if (error) {
            console.error(error);
            return;
        }

        usuarios = data || [];
    }

    const totalUsuarios = document.getElementById("totalUsuarios");
    const totalDocentes = document.getElementById("totalDocentes");
    const totalAdministrativos = document.getElementById("totalAdministrativos");
    const totalPendientes = document.getElementById("totalPendientes");

    if (totalUsuarios) {
        totalUsuarios.textContent = usuarios.length;
    }

    if (totalDocentes) {
        totalDocentes.textContent =
            usuarios.filter(u => u.tipo === "docente").length;
    }

    if (totalAdministrativos) {
        totalAdministrativos.textContent =
            usuarios.filter(u => u.tipo === "administrativo").length;
    }

    const { count, error } = await supabaseClient
        .from("solicitudes_cuentas")
        .select("*", { count: "exact", head: true })
        .eq("estado", "pendiente");

    if (error) {
        console.error("Error en solicitudes pendientes:", error);
    }

    if (totalPendientes) {
        totalPendientes.textContent = count || 0;
    }
}

// =======================================
// BUSCADOR
// =======================================

const buscador = document.getElementById("buscarUsuario");

if (buscador) {
    buscador.addEventListener("input", function () {
        mostrarUsuarios(this.value);
    });
}

// =======================================
// CERRAR SESIÓN
// =======================================

const botonCerrarSesion = document.getElementById("cerrarSesion");

if (botonCerrarSesion) {
    botonCerrarSesion.addEventListener("click", async function () {

        if (!confirm("¿Deseas cerrar tu sesión?")) return;

        await supabaseClient.auth.signOut();
        sessionStorage.removeItem("sesionEducSex");

        window.location.href = "index.html";
    });
}

// =======================================
// INICIAR PANEL
// =======================================

async function iniciarPanel() {

    if (!window.supabase || typeof supabaseClient === "undefined") {
        alert("No se pudo conectar con Supabase.");
        return;
    }

    const autorizado = await verificarAdministrador();

    if (!autorizado) return;

    await mostrarUsuarios();
    await cargarSolicitudes();
}

iniciarPanel();
