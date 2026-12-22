import { onMounted, ref } from 'vue';
import { useDebounce } from './debounce.comp.ts';

interface Extract {
  translation?: string;
  sigils: number[];
}
export type Corpus = Array<Extract>;

const save = useDebounce(
  () => localStorage.setItem('corpus', JSON.stringify(_corpus.value)),
  1000
);

const _corpus = ref([] as Corpus);

export function useCorpus() {

  onMounted(() => {
    const corpus = localStorage.getItem('corpus');
    if (!corpus) {
      return;
    }
    try {
      _corpus.value = JSON.parse(corpus) as Corpus;
      console.info('Corpus loaded');
    } catch {
      console.error('Unable to decode stored corpus');
    }
  });

  function corpusSort(a: Extract, b: Extract) {
    return a.sigils.join().localeCompare(b.sigils.join());
  }

  function get(sigils: number[]): Extract | undefined {
    return _corpus.value.find((e) => e.sigils.join() === sigils.join());
  }

  function set(sigils: number[], translation?: string) {
    const index = _corpus.value.findIndex((e) => e.sigils.join() === sigils.join());
    if (index < 0) {
      _corpus.value = [..._corpus.value, { translation, sigils }].sort(corpusSort) as Corpus;
    } else if (translation) {
      // update only if translation is provided to prevent data loss
      _corpus.value.splice(index, 1, { translation, sigils }) as Corpus;
    }

    save.debounce();
  }

  function unset(sigils: number[]) {
    _corpus.value = _corpus.value.filter((e) => e.sigils.join() !== sigils.join()) as Corpus;

    save.debounce();
  }

  interface FilterParams {
    value?: number;
    type?: 'word' | 'sentence';
    isTranslated?: boolean;
    translation?: string;
  };

  function filter({ value, type, isTranslated, translation }: FilterParams) {
    let filtered = _corpus.value;

    if (value) {
      filtered = filtered.filter((e) => e.sigils.includes(value));
    }

    if (type === 'word') {
      filtered = filtered.filter((e) => !e.sigils.includes(0));
    } else if (type === 'sentence') {
      filtered = filtered.filter((e) => e.sigils.includes(0));
    }

    if (isTranslated === true) {
      filtered = filtered.filter((e) => e.translation);
    } else if (isTranslated === false) {
      filtered = filtered.filter((e) => !e.translation);
    }

    if (translation) {
      filtered = filtered.filter((e) => e.translation?.includes(translation));
    }

    return filtered;
  }

  return {
    all: _corpus,
    get,
    set,
    unset,
    filter,
  };
}
