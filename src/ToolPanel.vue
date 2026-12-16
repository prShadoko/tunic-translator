<script setup lang="ts">
  import { computed, onMounted, ref, useTemplateRef } from 'vue';
  import { ChevronDownIcon } from '@lucide/vue';

  type Props = {
    /** The initial height in px */
    height: number;
    /** */
    title: string;
    /**  */
    closed?: boolean;
  };

  const {
    height: _height,
    title,
    closed: _closed = false,
  } = defineProps<Props>();

  /** under this height (px), the panel automatically collapses */
  const collapseThreshold = 30;

  const height = ref(_closed ? 0 : _height);
  const heightPx = computed(() => `${height.value}px`);
  const previousHeight = ref(_height);
  const resizing = ref(false);
  const collapsed = computed(() => height.value === 0);
  const contentElement = useTemplateRef('contentElement');
  
  const resize = (event: MouseEvent) => {
    // console.log('resize step');
    height.value = Math.max(0, height.value - event.movementY);
  };
  const resizeStart = (_event: MouseEvent) => {
    resizing.value = true;
    // start fom actual size, not hypothetic one (might be smaller if there is not enough space for both panels)
    const actualHeight = contentElement.value?.computedStyleMap().get('height');
    console.log({ actualHeight: actualHeight?.toString(), height: height.value });
    if (actualHeight) {
      const parsed = parseInt(actualHeight.toString());
      if (!Number.isNaN(parsed)) {
        height.value = parsed;
      }
    }
    previousHeight.value = height.value;
    document.addEventListener('mousemove', resize);
    document.addEventListener('mouseup', resizeStop);
  };
  const resizeStop = (_event: MouseEvent) => {
    // console.log('resize stop');
    document.removeEventListener('mousemove', resize);
    document.removeEventListener('mouseup', resizeStop);
    resizing.value = false;
    if (height.value < collapseThreshold) {
      height.value = 0;
    }

    saveState();
  };
  
  const toggle = () => {
    if (height.value === 0) {
      height.value = previousHeight.value;
      previousHeight.value = 0;
    } else {
      previousHeight.value = height.value;
      height.value = 0;
    }
    saveState();
  };

  const storageKey = `toolPanel-${title}`;
  const saveState = () => {
    const state = {
      height: height.value,
      previousHeight: previousHeight.value,
    };
    localStorage.setItem(storageKey, JSON.stringify(state));
  };
  const loadState = () => {
    const storedData = localStorage.getItem(storageKey);
    if (storedData) {
      const parsedData = JSON.parse(storedData);
      height.value = parsedData.height;
      previousHeight.value = parsedData.previousHeight;
    }
  };

  onMounted(() => {
    loadState();
  });
</script>

<template>
  <div :class="['tool-panel', { collapsed, resizing }]">
    <div
      class="handle"
      @mousedown.left.prevent="resizeStart"
    ></div>

    <div
      class="head toggle"
      @click.left.prevent="toggle"
    ><ChevronDownIcon class="chevron" /> {{ title }}</div>

    <div
      class="content"
      :style="`height: ${heightPx};`"
      ref="contentElement"
    >
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
  .tool-panel {
    width: 100%;
    /* using v-bind is too slow, apply height directly to the tag */

    .handle {
      cursor: ns-resize;

      margin-top: -1px;
      padding: 2px 0;

      &::before {
        display: block;
        border: 1px solid var(--bd-color);
        border-left: none;
        border-right: none;
        height: 2px;
        content: '';
      }
    }

    .head {
      padding: var(--sp);
      font-weight: 800;
      background-color: var(--bg-color-light);

      &:hover {
        background-color: var(--bg-color-dark);
      }

      .chevron {
        transition: rotate .2s;
      }
    }

    .content {
      overflow: hidden;
      /* display: flex; */
      /* flex-direction: column; */
    }
    
    &:not(.resizing) {
      .content {
        transition: max-height .5s, height .5s;
      }
    }

    &.collapsed {
      .head .chevron {
        rotate: 180deg;
      }
    }
  }
</style>
