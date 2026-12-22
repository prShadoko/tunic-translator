import { onMounted, ref } from 'vue';
import { useDebounce } from './debounce.comp.ts';

export interface Translation {
  value: number;
  sound?: string;
};
export type Dictionary = Array<Translation>;

const save = useDebounce(
  () => localStorage.setItem('dictionary', JSON.stringify(_dictionary.value)),
  1000
);

const _dictionary = ref([] as Dictionary);

export function useDictionary() {

  onMounted(() => {
    const dictionary = localStorage.getItem('dictionary');
    if (!dictionary) {
      return;
    }
    try {
      _dictionary.value = JSON.parse(dictionary);
      console.info('Dictionary loaded');
    } catch {
      console.error('Unable to decode stored dictionary');
    }
  });

  function dictSort(a: Translation, b: Translation) {
    return a.value - b.value;
  }

  function get(value: number): Translation | undefined {
    return _dictionary.value.find((d) => d.value === value);
  }

  function set(value: number, sound?: string) {
    const index = _dictionary.value.findIndex((d) => d.value === value);
    if (index < 0) {
      _dictionary.value = [..._dictionary.value, { value, sound }].sort(dictSort);
    } else if (sound) {
      // update only if sound is provided to prevent data loss
      _dictionary.value.splice(index, 1, { value, sound });
    }

    save.debounce();
  }

  function unset(value: number) {
    _dictionary.value = _dictionary.value.filter((d) => d.value !== value);

    save.debounce();
  }

  interface FilterParams {
    value?: number;
    isTranslated?: boolean;
    translation?: string;
  }

  function filter({ value, isTranslated, translation }: FilterParams) {
    let filtered = _dictionary.value;

    if (value) {
      filtered = filtered.filter((d) => (d.value & value) === value);
    }

    if (isTranslated === true) {
      filtered = filtered.filter((e) => e.sound);
    } else if (isTranslated === false) {
      filtered = filtered.filter((e) => !e.sound);
    }

    if (translation) {
      filtered = filtered.filter((e) => e.sound?.includes(translation));
    }

    return filtered;
  }

  return {
    get,
    set,
    unset,
    filter,
  };
}
