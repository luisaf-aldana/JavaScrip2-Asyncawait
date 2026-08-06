/* =========================================================
   ASIGNACIÓN 1 - Programación en JavaScript II
   Uso de fetch + async/await con la PokéAPI
   https://pokeapi.co/docs/v2
   ========================================================= */

// URL base de la API (evita repetirla en cada función)
const BASE_URL = "https://pokeapi.co/api/v2";

/* =========================================================
   1.a) Obtener detalles de un Pokémon por nombre
   ========================================================= */
async function obtenerDetallesPokemon(nombre) {
  try {
    // fetch retorna una Promesa, por eso usamos "await" para esperar la respuesta
    const respuesta = await fetch(`${BASE_URL}/pokemon/${nombre.toLowerCase()}`);

    // Si el Pokémon no existe, la API responde con un status distinto de 200
    if (!respuesta.ok) {
      throw new Error(`No se encontró el Pokémon "${nombre}" (status ${respuesta.status})`);
    }

    // Convertimos la respuesta a JSON (también es una Promesa, por eso el await)
    const datos = await respuesta.json();

    // Extraemos solo los datos que nos interesan mostrar
    const detalles = {
      id: datos.id,
      nombre: datos.name,
      alturaM: datos.height / 10,   // la API la da en decímetros
      pesoKg: datos.weight / 10,    // la API la da en hectogramos
      tipos: datos.types.map(t => t.type.name),
      imagen: datos.sprites.front_default,
      experienciaBase: datos.base_experience
    };

    console.log("1.a) Detalles del Pokémon:", detalles);
    return detalles;

  } catch (error) {
    console.error("Error en obtenerDetallesPokemon:", error.message);
    throw error;
  }
}

/* =========================================================
   1.b) Obtener habilidades de un Pokémon específico
   ========================================================= */
async function obtenerHabilidadesPokemon(nombre) {
  try {
    const respuesta = await fetch(`${BASE_URL}/pokemon/${nombre.toLowerCase()}`);

    if (!respuesta.ok) {
      throw new Error(`No se encontró el Pokémon "${nombre}" (status ${respuesta.status})`);
    }

    const datos = await respuesta.json();

    // "abilities" es un arreglo de objetos; extraemos solo el nombre de cada habilidad
    const habilidades = datos.abilities.map(hab => ({
      nombre: hab.ability.name,
      esOculta: hab.is_hidden
    }));

    console.log(`1.b) Habilidades de ${nombre}:`, habilidades);
    return habilidades;

  } catch (error) {
    console.error("Error en obtenerHabilidadesPokemon:", error.message);
    throw error;
  }
}

/* =========================================================
   1.c) Obtener información sobre un tipo específico
        (ejemplo: agua -> "water")
   ========================================================= */
async function obtenerInfoTipo(tipo) {
  try {
    const respuesta = await fetch(`${BASE_URL}/type/${tipo.toLowerCase()}`);

    if (!respuesta.ok) {
      throw new Error(`No se encontró el tipo "${tipo}" (status ${respuesta.status})`);
    }

    const datos = await respuesta.json();

    const infoTipo = {
      nombre: datos.name,
      // Pokémon que pertenecen a este tipo (mostramos solo los primeros 10 para no saturar)
      pokemonDeEsteTipo: datos.pokemon.slice(0, 10).map(p => p.pokemon.name),
      // Relaciones de daño: contra qué tipos es fuerte/débil
      dobleDaño: datos.damage_relations.double_damage_to.map(t => t.name),
      mediaDaño: datos.damage_relations.half_damage_to.map(t => t.name),
      sinDaño: datos.damage_relations.no_damage_to.map(t => t.name)
    };

    console.log(`1.c) Información del tipo ${tipo}:`, infoTipo);
    return infoTipo;

  } catch (error) {
    console.error("Error en obtenerInfoTipo:", error.message);
    throw error;
  }
}

/* =========================================================
   1.d) Obtener una lista de los primeros 50 Pokémon
   (offset = desde qué posición empezar a contar, por defecto 0)
   ========================================================= */
async function obtenerPrimeros50Pokemon(offset = 0) {
  try {
    // El endpoint de lista soporta paginación con "limit" y "offset"
    const respuesta = await fetch(`${BASE_URL}/pokemon?limit=50&offset=${offset}`);

    if (!respuesta.ok) {
      throw new Error(`Error al obtener la lista (status ${respuesta.status})`);
    }

    const datos = await respuesta.json();

    // "results" es un arreglo de objetos { name, url }
    const listaPokemon = datos.results.map((p, index) => ({
      numero: index + 1,
      nombre: p.name,
      url: p.url
    }));

    console.log("1.d) Primeros 50 Pokémon:", listaPokemon);
    return listaPokemon;

  } catch (error) {
    console.error("Error en obtenerPrimeros50Pokemon:", error.message);
    throw error;
  }
}

/* =========================================================
   PUNTO 2: Interfaz para buscar y mostrar un Pokémon
   ========================================================= */
async function buscarYMostrarPokemon() {
  const input = document.getElementById("inputNombre");
  const contenedorResultado = document.getElementById("resultado");
  const nombre = input.value.trim();

  if (!nombre) {
    contenedorResultado.innerHTML = `<p class="error">Por favor escribe el nombre de un Pokémon.</p>`;
    return;
  }

  contenedorResultado.innerHTML = `<p class="cargando">Buscando "${nombre}"...</p>`;

  try {
    // Reutilizamos las funciones del punto 1 para no repetir código
    const detalles = await obtenerDetallesPokemon(nombre);
    const habilidades = await obtenerHabilidadesPokemon(nombre);

    // Construimos el HTML de la tarjeta de resultado
    const tiposHTML = detalles.tipos
      .map(t => `<span class="tipo-badge">${t}</span>`)
      .join("");

    const habilidadesHTML = habilidades
      .map(h => `${h.nombre}${h.esOculta ? " (oculta)" : ""}`)
      .join(", ");

    contenedorResultado.innerHTML = `
      <div class="pokemon-card">
        <img src="${detalles.imagen}" alt="${detalles.nombre}" />
        <div class="pokemon-info">
          <h3>#${detalles.id} ${detalles.nombre}</h3>
          <p><strong>Tipos:</strong> ${tiposHTML}</p>
          <p><strong>Altura:</strong> ${detalles.alturaM} m</p>
          <p><strong>Peso:</strong> ${detalles.pesoKg} kg</p>
          <p><strong>Experiencia base:</strong> ${detalles.experienciaBase}</p>
          <p><strong>Habilidades:</strong> ${habilidadesHTML}</p>
        </div>
      </div>
    `;

  } catch (error) {
    contenedorResultado.innerHTML = `<p class="error">No se pudo encontrar "${nombre}". Verifica el nombre e intenta de nuevo.</p>`;
  }
}

/* =========================================================
   Funciones auxiliares para mostrar resultados en pantalla
   (usadas por los botones de prueba del Punto 1)
   ========================================================= */
function mostrarEnSalida(contenido) {
  const salida = document.getElementById("salida");
  salida.textContent = JSON.stringify(contenido, null, 2);
}

function mostrarCargando() {
  const salida = document.getElementById("salida");
  salida.textContent = "Cargando...";
}

function mostrarErrorEnSalida(mensaje) {
  const salida = document.getElementById("salida");
  salida.innerHTML = `<span class="error">${mensaje}</span>`;
}

/* =========================================================
   Eventos de los botones (conectan la interfaz con las funciones)
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {

  // Botón del buscador (Punto 2)
  document.getElementById("btnBuscar").addEventListener("click", buscarYMostrarPokemon);

  // También permite buscar presionando "Enter"
  document.getElementById("inputNombre").addEventListener("keypress", (e) => {
    if (e.key === "Enter") buscarYMostrarPokemon();
  });

  // Botón 1.a) Detalles de un Pokémon (usa el nombre escrito en el input)
  document.getElementById("btnDetalles").addEventListener("click", async () => {
    const nombre = document.getElementById("inputDetalles").value.trim();

    if (!nombre) {
      mostrarErrorEnSalida("Escribe el nombre de un Pokémon.");
      return;
    }

    mostrarCargando();
    try {
      const datos = await obtenerDetallesPokemon(nombre);
      mostrarEnSalida(datos);
    } catch (error) {
      mostrarErrorEnSalida(error.message);
    }
  });

  // Botón 1.b) Habilidades de un Pokémon (usa el nombre escrito en el input)
  document.getElementById("btnHabilidades").addEventListener("click", async () => {
    const nombre = document.getElementById("inputHabilidades").value.trim();

    if (!nombre) {
      mostrarErrorEnSalida("Escribe el nombre de un Pokémon.");
      return;
    }

    mostrarCargando();
    try {
      const datos = await obtenerHabilidadesPokemon(nombre);
      mostrarEnSalida(datos);
    } catch (error) {
      mostrarErrorEnSalida(error.message);
    }
  });

  // Botón 1.c) Información de un tipo (usa el tipo escrito en el input, ej: water, fire, grass)
  document.getElementById("btnTipo").addEventListener("click", async () => {
    const tipo = document.getElementById("inputTipo").value.trim();

    if (!tipo) {
      mostrarErrorEnSalida("Escribe un tipo (en inglés, ej: water, fire, grass).");
      return;
    }

    mostrarCargando();
    try {
      const datos = await obtenerInfoTipo(tipo);
      mostrarEnSalida(datos);
    } catch (error) {
      mostrarErrorEnSalida(error.message);
    }
  });

  // Botón 1.d) Primeros 50 Pokémon (usa el offset escrito en el input)
  document.getElementById("btnLista").addEventListener("click", async () => {
    const offsetInput = document.getElementById("inputOffset").value;
    const offset = offsetInput === "" ? 0 : parseInt(offsetInput, 10);

    mostrarCargando();
    try {
      const datos = await obtenerPrimeros50Pokemon(offset);
      mostrarEnSalida(datos);
    } catch (error) {
      mostrarErrorEnSalida(error.message);
    }
  });

});