<template>
  <div class="tabs" :class="vertical ? 'vertical' : ''">
    <ul class="tabs__header" :class="[tabsPosition]">
      <li v-for="(tab, index) in tabs" :key="index" :class="{ 'tab__selected': (selectedTab === tab.title) }"
        @click="selectedTab = tab.title">
        <i v-if="tab.faIcon !== null" :class="tab.faIcon"></i> {{ tab.title }}
      </li>
    </ul>
    <slot />
  </div>
</template>

<script lang="ts" setup>

const props = defineProps({
  vertical: {
    type: Boolean,
    default: false
  },
  tabsPosition: {
    type: String,
    default: 'start'
  }
})

const { vertical, tabsPosition } = toRefs(props)

// Funcionalidad para cambiar entre pestañas
const slots: any = useSlots()
// ponytail: filtra vnodes de comentario (tabs con v-if falso)
const tabs = ref(slots.default().filter((tab: any) => tab.props?.title).map(function (tab: any) {
  return {
    title: tab.props.title,
    faIcon: tab.props['fa-icon'],
  }
}))

const selectedTab = ref(tabs.value[0].title)
provide('selectedTab', selectedTab)
</script>

<style lang="scss">
.tabs {
  &.vertical {
    display: flex;
    gap: 1rem;

    .tabs__header {
      width: 25%;
      flex-direction: column;
      background: white;
      z-index: 10;

      li {
        justify-content: flex-start;
      }
    }
  }
}

ul.tabs__header {
  width: 100%;
  display: flex;
  gap: 0.5rem;
  list-style: none;
  margin: 0;
  padding: 0;
  &.center {
    justify-content: center;
    align-items: center;
  }
}

ul.tabs__header>li {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin: 0;
  padding: 15px 30px;
  color: $primary;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.5s;

  &.tab__selected,
  &:hover,
  &:active {
    background-color: $primary;
    color: white;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
  }
}

.tab {
  width: 100%;
  display: inline-block;
  border: 1px solid #d8d6de;
  border-radius: 8px;
  padding: 20px;
  color: black;
}
</style>