<template>
  <nav class="d-flex justify-center">
    <ul v-if="totalPages > 10" class="pagination">
      <li class="page-item">
        <button class="page-button btn-alt" @click.prevent="
          actualPage == 1
            ? changePage(1)
            : changePage(actualPage - 1)
          " :disabled="actualPage == 1">Anterior</button>
      </li>
      <li class="page-item" :class="actualPage == 1 ? 'active' : ''">
        <button class="page-button btn-alt" @click.prevent="changePage(1)">1</button>
      </li>
      <li class="page-item" :class="actualPage == 2 ? 'active' : ''">
        <button class="page-button btn-alt" @click.prevent="changePage(2)">2</button>
      </li>
      <li class="page-item" :class="actualPage == 3 ? 'active' : ''">
        <button class="page-button btn-alt" @click.prevent="changePage(3)">3</button>
      </li>

      <li v-if="actualPage !== 4" class="page-item">
        <span class="page-button btn-alt">...</span>
      </li>
      <li v-if="actualPage > 3 && actualPage < totalPages - 2" class="page-item active">
        <button class="page-button btn-alt" @click.prevent="changePage(actualPage)">{{ actualPage }}</button>
      </li>
      <li v-if="actualPage > 3 && actualPage < totalPages - 3" class="page-item">
        <span class="page-button btn-alt">...</span>
      </li>

      <li class="page-item" :class="actualPage == totalPages - 2 ? 'active' : ''">
        <button class="page-button btn-alt" @click.prevent="changePage(totalPages - 2)">{{ totalPages - 2 }}</button>
      </li>
      <li class="page-item" :class="actualPage == totalPages - 1 ? 'active' : ''">
        <button class="page-button btn-alt" @click.prevent="changePage(totalPages - 1)">{{ totalPages - 1 }}</button>
      </li>
      <li class="page-item" :class="actualPage == totalPages ? 'active' : ''">
        <button class="page-button btn-alt" @click.prevent="changePage(totalPages)">{{ totalPages }}</button>
      </li>
      <li class="page-item">
        <button class="page-button btn-alt" @click.prevent="
          actualPage == totalPages
            ? changePage(totalPages)
            : changePage(actualPage + 1)
          " :disabled="actualPage == totalPages">Siguiente</button>
      </li>
    </ul>
    <ul v-else class="pagination">
      <li class="page-item">
        <button class="page-button btn-alt" @click.prevent="
          actualPage == 1
            ? changePage(1)
            : changePage(actualPage - 1)
          " :disabled="actualPage == 1">Anterior</button>
      </li>
      <li v-for="(page, index) in totalPages" :key="index" class="page-item" :class="page == actualPage ? 'active' : ''">
        <button class="page-button btn-alt" @click.prevent="changePage(page)">{{
          page
        }}</button>
      </li>
      <li class="page-item">
        <button class="page-button btn-alt" @click.prevent="
          actualPage == totalPages
            ? changePage(totalPages)
            : changePage(actualPage + 1)
          " :disabled="actualPage == totalPages">Siguiente</button>
      </li>
    </ul>
  </nav>
</template>

<script type="ts" setup>
const props = defineProps({
  actualPage: Number,
  totalPages: Number,
  emit: String,
})

const emit = defineEmits(['changePage'])
function changePage(page) {
  emit('changePage', page)
}
</script>

<style lang="scss" scoped>
.pagination {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
  list-style: none;

  .page-item {
    &.active {
      .page-button {
        color: white;
        background-color: $primary;
      }
    }

  }
}
</style>