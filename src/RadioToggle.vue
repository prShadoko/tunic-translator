<script lang="ts" setup>
import { v6 as newUuid } from 'uuid';
import { ref } from 'vue';

interface Props {
  title: string;
  options: string[];
  default?: string;
};

const { title, options, default: defaultOption = undefined } = defineProps<Props>();

const name = newUuid();

const value = ref<string | null>(null);
const toggle = (event: MouseEvent) => {
  if (!event.target) {
    return;
  }
  
  const target = event.target as HTMLLabelElement;
  const input = target.querySelector('input');
  if (input?.checked) {
    event.preventDefault();
    input.checked = false;
    value.value = null;
  }
};

defineExpose({ value });
</script>

<template>
  <div class="radio-toggle">
    <div class="title">{{ title }}</div>
    <template v-for="option in options">
      <label
        :for="`${name}-${option}`"
        @click.left="toggle"
      >
        {{ option }}
        <input
          type="radio"
          :name
          :checked="option === defaultOption"
          :value="option"
          :id="`${name}-${option}`"
          v-model="value"
        />
      </label>
    </template>
  </div>
</template>

<style scoped>
.radio-toggle {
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

    input[type="radio"] {
      display: none;
    }
  }
}
</style>