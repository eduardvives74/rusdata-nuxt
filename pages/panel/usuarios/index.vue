<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Usuarios</h1>
    </div>
    <div class="panel-box">
      <div class="d-flex">
        <div class="col-12">
          <h2>Lista de usuarios</h2>
        </div>
        <div class="col-12">
          <div class="d-flex">
            <div class="col-4">
              <transition name="fade-in-fast" mode="out-in">
                <button
                  v-if="usuariosSeleccionados.length > 0"
                  class="btn btn-danger mt-1"
                  @click="eliminarUsuariosSeleccionados"
                >
                  Eliminar Seleccionados
                </button>
              </transition>
            </div>
            <div class="col-8">
              <div class="input">
                <label for=""><strong>Buscar Usuario:</strong> </label>
                <input
                  type="text"
                  @input="buscarUsuario"
                  v-model="queryUsuario"
                  placeholder="Buscar por nombre, apellido, usuario, correo, etc."
                />
              </div>
            </div>
          </div>

          <table class="table-usuarios mt-2">
            <thead>
              <tr>
                <th>
                  <input type="checkbox" @click="selectAllBox($event)" />
                </th>
                <th class="fecha-registro">Fecha de Registro</th>
                <th class="nombre">Nombre</th>
                <th class="usuario">Usuario</th>
                <th class="email">Correo</th>
                <th class="tipo">Tipo</th>
                <th class="empresa">Empresa</th>
                <th class="telefono">Teléfono</th>
                <th></th>
              </tr>
            </thead>
            <tbody v-if="loading">
              <tr>
                <td colspan="9" class="text-center">Cargando Usuarios</td>
              </tr>
            </tbody>
            <tbody v-else-if="!loading && usuarioErrors.success === false">
              <tr>
                <td colspan="9" class="text-center">
                  No hay usuarios cargados.
                </td>
              </tr>
            </tbody>
            <tbody v-else>
              <tr v-for="usuario in usuarios" :key="usuario.id">
                <td>
                  <input
                    type="checkbox"
                    name="usuarios-eliminar"
                    :id="usuario.id"
                    :value="usuario.id"
                    v-model="usuariosSeleccionados"
                  />
                </td>
                <td class="fecha-registro">
                  {{ $toDDMMYYYY(usuario.creadoEn) }}
                </td>
                <td class="nombre">
                  {{ usuario.nombre }} {{ usuario.apellido }}
                </td>
                <td class="usuario">
                  {{ usuario.usuario }}
                </td>
                <td class="email">
                  {{ usuario.correo }}
                </td>
                <td class="tipo">
                  <Etiqueta :label="usuario.tipo" variant="primary" />
                </td>
                <td class="empresa">
                  {{ usuario.empresa || "N/A" }}
                </td>
                <td class="telefono">
                  {{ usuario.telefono || "N/A" }}
                </td>
                <td class="opciones">
                  <button
                    class="btn opciones-btn"
                    @click="showOptions(usuario.id)"
                    :class="optActiva === usuario.id ? 'mostrar' : ''"
                  >
                    <i class="fas fa-tools"></i>
                    <span>Opciones</span>
                    <transition name="fade-in" mode="out-in">
                      <div class="sub-items">
                        <NuxtLink
                          :to="`/panel/usuarios/${usuario.id}`"
                          class="btn-alt opcion"
                        >
                          <i class="fa fa-pencil" aria-hidden="true"></i>
                          <span>Editar</span>
                        </NuxtLink>
                        <button
                          class="btn-alt opcion"
                          @click="
                            eliminarUsuario(
                              usuario.id,
                              `${usuario.nombre} ${usuario.apellido}`
                            )
                          "
                        >
                          <i class="fa fa-trash" aria-hidden="true"></i>
                          <span>Borrar</span>
                        </button>
                      </div>
                    </transition>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="mt-2 mb-1">
            <Paginacion
              :actualPage="actualPage"
              :totalPages="totalPages"
              emit="changePage"
              @changePage="changePagePagel"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import Swal from "sweetalert2";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();

// Reactive data
const usuarios: any = ref([]);
const optActiva: any = ref(null);
const usuariosSeleccionados: any = ref([]);
const queryUsuario = ref("");

const usuarioErrors = ref({
  success: false,
  message: "",
});
const loading = ref(true);

// Pagination
const usuariosPerPage = ref(10);
const actualPage = ref(1);
const totalPages = ref(1);

const emit = defineEmits(["changePage", "getUsuarios"]);

function changePagePagel(page: number) {
  actualPage.value = page;
  getUsuarios();
  emit("changePage", page);
}

// Obtener Usuarios - usando el endpoint mejorado
async function getUsuarios() {
  try {
    loading.value = true;
    let url = `${config.public.apiBase}/usuarios?pagina=${actualPage.value}&porPagina=${usuariosPerPage.value}`;

    // Agregar parámetro de búsqueda si existe
    if (queryUsuario.value !== "") {
      url += `&busqueda=${encodeURIComponent(queryUsuario.value)}`;
    }

    const response: any = await axios.get(url);

    usuarioErrors.value.success = true;
    loading.value = false;
    usuarios.value = response.data.usuarios || [];
    totalPages.value = response.data.totalPages || 1;
    emit("getUsuarios");
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    usuarioErrors.value.success = false;
    usuarioErrors.value.message = "Error al cargar usuarios";
    loading.value = false;
  }
}

// Inicializar carga de usuarios
getUsuarios();

// Buscar Usuarios - usando el mismo endpoint con parámetro de búsqueda
const buscarUsuario = async function () {
  // Resetear a la primera página cuando se busca
  actualPage.value = 1;
  await getUsuarios();
};

// Seleccionar Todos
const selectAllBox = function (event: any) {
  if (
    usuariosSeleccionados.value.length < usuarios.value.length &&
    event.target.checked
  ) {
    usuarios.value.forEach((usuario: any) => {
      usuariosSeleccionados.value.push(usuario.id);
    });
  } else {
    usuariosSeleccionados.value = [];
  }
};

// Eliminar un Usuario
function eliminarUsuario(id: string, nombre: string) {
  Swal.fire({
    title: `¿Seguro que quieres borrar a ${nombre}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Sí, eliminarlo!",
    cancelButtonText: "Cancelar",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const response: any = await $fetch(
          `${config.public.apiBase}/usuarios/id/${id}`,
          {
            method: "DELETE",
            body: {
              nombre: nombre,
            },
          }
        );

        if (response?.success === true) {
          getUsuarios();
          Swal.fire(
            response.message || "Usuario eliminado correctamente",
            "",
            "success"
          );
        } else {
          Swal.fire(
            "Error al eliminar usuario",
            response?.message || "Algo salió mal, intente nuevamente",
            "error"
          );
        }
      } catch (error) {
        console.error("Error al eliminar usuario:", error);
        Swal.fire(
          "Error",
          "No se pudo eliminar el usuario. Intente nuevamente.",
          "error"
        );
      }
    }
  });
}

// Eliminar Usuarios Seleccionados
function eliminarUsuariosSeleccionados() {
  Swal.fire({
    title: `¿Seguro que quieres borrar los usuarios seleccionados?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Sí, eliminarlos!",
    cancelButtonText: "Cancelar",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const response: any = await $fetch(
          `${config.public.apiBase}/usuarios`,
          {
            method: "DELETE",
            body: {
              usuarios: usuariosSeleccionados.value,
            },
          }
        );

        if (response?.success === true) {
          usuariosSeleccionados.value = [];
          getUsuarios();
          Swal.fire(
            response.message || "Usuarios eliminados correctamente",
            "",
            "success"
          );
        } else {
          Swal.fire(
            "Error al eliminar usuarios",
            response?.message || "Algo salió mal, intente nuevamente",
            "error"
          );
        }
      } catch (error) {
        console.error("Error al eliminar usuarios:", error);
        Swal.fire(
          "Error",
          "No se pudieron eliminar los usuarios. Intente nuevamente.",
          "error"
        );
      }
    }
  });
}

// Mostrar opciones
const showOptions = function (id: any) {
  if (optActiva.value === null || optActiva.value !== id) {
    optActiva.value = id;
  } else {
    optActiva.value = null;
  }
};
</script>

<style lang="scss" scoped>
.table-usuarios {
  .fecha-registro {
    width: 12%;
  }

  .nombre {
    width: 18%;
    text-align: left;
  }

  .usuario {
    width: 12%;
    text-align: left;
  }

  .email {
    width: 20%;
    text-align: left;
  }

  .tipo {
    width: 10%;
  }

  .empresa {
    width: 15%;
    text-align: left;
  }

  .telefono {
    width: 10%;
    text-align: left;
  }

  .opciones {
    width: 8%;
    text-align: center;
  }
}

.opciones-btn {
  position: relative;
  margin: 0 auto;

  .sub-items {
    position: absolute;
    display: none;
    top: 100%;
    left: 0;
  }

  &.mostrar {
    .sub-items {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 0.5rem;
      background: white;
      box-shadow: 0 0 20px rgba($color: $primary, $alpha: 0.25);
      z-index: 10;
    }
  }
}
</style>
