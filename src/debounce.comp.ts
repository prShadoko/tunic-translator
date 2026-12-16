import { ref } from 'vue';

export function useDebounce(task: () => void, delay: number) {
  const handle = ref(0);
  
  function debounce() {
    if (handle.value) {
      cancel();
    }
    handle.value = setTimeout(task, delay);
  }

  function cancel() {
    clearTimeout(handle.value);
  }

  return {
    debounce,
    cancel,
  };
}
