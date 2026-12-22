<script lang="ts" setup>
import { v6 as newUuid } from 'uuid';
import { ref } from 'vue';

interface Props {
  title: string;
};

const { title } = defineProps<Props>();

const name = newUuid();

const value = ref<string | null>(null);
defineExpose({ value });
</script>

<template>
  <div class="text-input">
    <label :for="name">
      <div class="title">{{ title }}</div>
      <input
        type="text"
        :name
        :id="name"
        v-model="value"
      />
    </label>
  </div>
</template>

<style scoped>
.text-input {
  --border: 1px solid var(--bd-color);

  display: inline-block;
  
  label > * {
    display: inline-block;
    padding: var(--sp-half) var(--sp);
    border-top: var(--border);
    border-bottom: var(--border);

    &:first-child {
      border-radius: var(--corner) 0 0 var(--corner);
      border-left: var(--border);
    }
    
    &:last-child {
      border-radius: 0 var(--corner) var(--corner) 0;
      border-right: var(--border);
    }
  }

  .title {
    background-color: var(--bg-color-light);
    border-right: var(--border);
    font-weight: 600;
  }

  input {
    border-left: none;
  }
}
</style>