<template>
  <nav aria-label="Breadcrumb" class="breadcrumb-container py-2">
    <ol class="breadcrumb">
      <li class="item">
        <NuxtLink to="/" class="text-gray-500 hover:text-gray-700">
          Inicio
        </NuxtLink>
      </li>
      <template v-for="(crumb, index) in computedBreadcrumbs" :key="index">
        <li class="item divider">/</li>
        <li class="item">
          <NuxtLink 
            :to="crumb.path"
            :class="[
              'capitalize',
              index === computedBreadcrumbs.length - 1 
                ? 'text-gray-900 font-medium cursor-default pointer-events-none' 
                : 'text-gray-500 hover:text-gray-700'
            ]"
          >
            {{ formatCrumb(crumb.name) }}
          </NuxtLink>
        </li>
      </template>
    </ol>
  </nav>
</template>

<script lang="ts" setup> 
const route = useRoute()

const props = defineProps({
  product: {
    type: Object,
    default: null
  }
})

// Function to build the deepest category hierarchy path
const buildCategoryHierarchy = (categories: any) => {
  if (!categories || categories.length === 0) return []

  // Remove duplicates based on _id
  const uniqueCategories = categories.filter((cat: any, index: number, self: any[]) => 
    index === self.findIndex((c: any) => c._id === cat._id)
  )

  // Function to build complete path from a category to root
  const buildPathToRoot = (category: any): any[] => {
    const path = []
    let current = category
    
    while (current) {
      path.unshift(current) // Add to beginning to maintain order from root to leaf
      current = current.categoriaPadre
    }
    
    return path
  }

  // Find all possible paths from root to leaf
  const allPaths = uniqueCategories.map(cat => buildPathToRoot(cat))
  
  // Find the longest path (deepest hierarchy)
  const longestPath = allPaths.reduce((longest, current) => 
    current.length > longest.length ? current : longest, []
  )

  // Convert to breadcrumb format
  return longestPath.map((cat: any, index: number) => {
    // Build cumulative path for each level
    const pathSegments = longestPath.slice(0, index + 1).map((c: any) => c.slug)
    const path = `/categoria-producto/${pathSegments.join('/')}`
    
    return {
      name: cat.nombre,
      path
    }
  })
}

// Compute breadcrumbs based on either product categories or current route
const computedBreadcrumbs = computed(() => {
  if (props.product) {
    return buildCategoryHierarchy(props.product.categorias)
  }
  
  // Default route-based breadcrumbs
  const pathSegments = route.path.split('/').filter(Boolean)
  return pathSegments.map((segment, index) => {
    const path = '/' + pathSegments.slice(0, index + 1).join('/')
    return {
      name: segment,
      path
    }
  })
})

// Format breadcrumb text
const formatCrumb = (text: string) => {
  // Replace hyphens and underscores with spaces
  const formatted = text.replace(/[-_]/g, ' ')
  // Capitalize first letter of each word
  return formatted
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
</script>

<style lang="scss" scoped>
.breadcrumb-container {
  .breadcrumb {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
    list-style: none;
    .item {
      font-size: small;
      font-weight: 700;
      text-transform: uppercase;
      transition: all 0.3s ease-in-out;
      a {
        color: inherit;
        text-decoration: none;
        font-weight: 400;
        font-size: 10px;
      }
      &:hover {
        color: $primary;
      }
    }
  }
}
</style>