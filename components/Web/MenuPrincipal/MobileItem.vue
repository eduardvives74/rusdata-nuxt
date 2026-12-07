<template>
  <div class="mobile-menu-item">
    <div class="mobile-item-header">
      <NuxtLink 
        v-if="!item.childrens?.length"
        :to="item.url" 
        class="mobile-link"
        @click="handleLinkClick"
      >
        {{ item.label }}
      </NuxtLink>
      <div v-else class="mobile-label">
        <NuxtLink :to="item.url"  class="label-text" @click="handleLinkClick">{{ item.label }}</NuxtLink>
        <button
          type="button"
          class="mobile-arrow"
          :aria-label="'Subcategorías de ' + item.label"
          :aria-expanded="isSubmenuOpen"
          @click="toggleSubmenu"
        >
          <i class="fas fa-chevron-down" :class="{ rotate: isSubmenuOpen }" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <!-- Submenu -->
    <div 
      v-if="item.childrens?.length"
      :class="['mobile-submenu', { 'open': isSubmenuOpen }]"
    >
      <WebMenuPrincipalMobileItem 
        v-for="(childItem, childIndex) in item.childrens"
        :key="childIndex"
        :item="childItem"
        :depth="depth + 1"
        :onClose="onClose"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
interface MobileMenuItemProps {
  item: any;
  depth: number;
  onClose: () => void;
}

const props = defineProps<MobileMenuItemProps>();
const isSubmenuOpen = ref(false);

const toggleSubmenu = () => {
  isSubmenuOpen.value = !isSubmenuOpen.value;
};

const handleLinkClick = () => {
  props.onClose();  // Añade esta función
};
</script>

<style lang="scss" scoped>
.mobile-menu-item {
  border-bottom: 1px solid #eee;

  &:last-child {
    border-bottom: none;
  }
  .mobile-item-header {
    display: flex;
    align-items: center;
    padding: 8px 0;

    .mobile-link,
    .mobile-label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      text-decoration: none;
      color: #333;
      font-size: 14px;

      .label-text {
        color: inherit;
        text-decoration: none;
      }
    }

    .mobile-arrow {
      min-width: 36px; padding: 6px; border: 0; background: white; color: var(--rus-navy); box-shadow: none;
      cursor: pointer;
      transition: transform 0.3s ease;

      .rotate {
        transform: rotate(180deg);
      }
    }
  }

  .mobile-submenu {
    display: none;
    padding-left: 20px;
    
    &.open {
      display: block;
    }
  }
}

// Estilos específicos según la profundidad
.mobile-menu-item {
  &[data-depth="0"] {
    > .mobile-item-header {
      font-weight: bold;
    }
  }

  &[data-depth="1"] {
    padding-left: 20px;
    background: #f9f9f9;
  }

  &[data-depth="2"] {
    padding-left: 40px;
    background: #f5f5f5;
  }
}
</style>