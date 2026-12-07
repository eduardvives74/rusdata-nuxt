<template>
  <div class="dynamic-page">
    <section
      v-for="section in pageData?.sections"
      :key="section.id"
      class="page-section"
      :style="getSectionStyle(section)"
    >
      <div
        class="section-grid"
        :class="getResponsiveClasses(section.layout)"
      >
        <div
          v-for="column in section.columns"
          :key="column.id"
          class="section-column"
        >
          <component
            v-for="block in column.blocks"
            :key="block.id"
            :is="getComponent(block.type)"
            v-bind="block.props"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { Section, LayoutConfig } from '~/types/page-builder'

const route = useRoute()
const { getComponent } = usePageBuilder()

const { data: pageData, error } = await useFetch(`/api/pages/by-slug/${route.params.slug}`)

if (error.value || !pageData.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Página no encontrada',
    fatal: true
  })
}

const getSectionStyle = (section: Section) => {
  return {
    backgroundColor: section.props?.backgroundColor || '#ffffff',
    padding: section.props?.padding || '2rem',
    margin: section.props?.margin || '0'
  }
}

const getResponsiveClasses = (layout: LayoutConfig) => {
  return {
    [`desktop-cols-${layout.desktop}`]: true,
    [`tablet-cols-${layout.tablet}`]: true,
    [`mobile-cols-${layout.mobile}`]: true
  }
}
</script>

<style scoped>
.dynamic-page {
  width: 100%;
}

.page-section {
  width: 100%;
}

.section-grid {
  display: grid;
  gap: 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
}

.desktop-cols-1 { grid-template-columns: repeat(1, 1fr); }
.desktop-cols-2 { grid-template-columns: repeat(2, 1fr); }
.desktop-cols-3 { grid-template-columns: repeat(3, 1fr); }
.desktop-cols-4 { grid-template-columns: repeat(4, 1fr); }
.desktop-cols-6 { grid-template-columns: repeat(6, 1fr); }
.desktop-cols-12 { grid-template-columns: repeat(12, 1fr); }

@media (max-width: 1024px) {
  .tablet-cols-1 { grid-template-columns: repeat(1, 1fr) !important; }
  .tablet-cols-2 { grid-template-columns: repeat(2, 1fr) !important; }
  .tablet-cols-3 { grid-template-columns: repeat(3, 1fr) !important; }
  .tablet-cols-4 { grid-template-columns: repeat(4, 1fr) !important; }
  .tablet-cols-6 { grid-template-columns: repeat(6, 1fr) !important; }
  .tablet-cols-12 { grid-template-columns: repeat(12, 1fr) !important; }
}

@media (max-width: 768px) {
  .mobile-cols-1 { grid-template-columns: repeat(1, 1fr) !important; }
  .mobile-cols-2 { grid-template-columns: repeat(2, 1fr) !important; }
  .mobile-cols-3 { grid-template-columns: repeat(3, 1fr) !important; }
  .mobile-cols-4 { grid-template-columns: repeat(4, 1fr) !important; }
  .mobile-cols-6 { grid-template-columns: repeat(6, 1fr) !important; }
  .mobile-cols-12 { grid-template-columns: repeat(12, 1fr) !important; }
}

.section-column {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
</style>