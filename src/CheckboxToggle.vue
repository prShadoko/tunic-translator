<script lang="ts" setup>
import { v6 as newUuid } from 'uuid';
import { ref } from 'vue';

interface Props<A extends string, B extends string> {
  title: string;
  /** [unchecked, checked] */
  options: [A, B];
  default?: A | B;
};

const { title, options, default: defaultOption = undefined } = defineProps<Props<string, string>>();
const [off, on] = options;

const name = newUuid();

const value = ref<string>(defaultOption ?? off);

defineExpose({ value });
</script>

<template>
  <div class="checkbox-toggle">
    <div class="title">{{ title }}</div>
      <label
        :for="name"
      >
        {{ value }}
        <input
          type="checkbox"
          :name
          :id="name"
          v-model="value"
          :true-value="on"
          :false-value="off"
        />
      </label>
  </div>
</template>

<style scoped>
.checkbox-toggle {
  --border: 1px solid var(--bd-color);

  display: inline-block;
  
  & > * {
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

  label {
    background-color: var(--bg-color);

    &:not(:has(input:checked)):hover {
      background-color: var(--bg-color-dark);
    }

    &:has(input:checked) {
      background-color: var(--bg-color-light);
    }

    input[type="checkbox"] {
      display: none;
    }
  }
}
</style>