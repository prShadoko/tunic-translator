<script setup lang="ts">
import '@fontsource-variable/manrope';
import { ArrowDownToDotIcon, ArrowUpFromDotIcon, EraserIcon, ListPlusIcon, PlusIcon, TrashIcon } from '@lucide/vue';
import { v4 as newUuid } from 'uuid';
import { computed, ref, useTemplateRef } from 'vue';
import { useCorpus } from './corpus.store.ts';
import { useDictionary } from './dictionary.store.ts';
import CheckboxToggle from './CheckboxToggle.vue';
import RadioToggle from './RadioToggle.vue';
import Sigil from './Sigil.vue';
import TextInput from './TextInput.vue';
import ToolPanel from './ToolPanel.vue';

const dictionary = useDictionary();
const corpus = useCorpus();

interface TextSigil {
  value: number;
  uuid: string;
}

const editable = ref<string | null>(null);

const deselectSigil = () => {
  editable.value = null;
};

const selectSigil = (uuid: string) => {
  editable.value = uuid;
};

const filterDictionarySelection = useTemplateRef('filterDictionarySelection');
const filterDictionaryTranslated = useTemplateRef('filterDictionaryTranslated');
const filterDictionarySearch = useTemplateRef('filterDictionarySearch');
const filteredDictionary = computed(() => {
  const value = text.value.find(({ uuid }) => uuid === editable.value)?.value;
  return dictionary.filter({
    ...(filterDictionarySelection.value?.value === 'Yes' ? { value } : {}),
    ...(filterDictionaryTranslated.value?.value !== null ? { isTranslated: filterDictionaryTranslated.value?.value === 'Yes' } : {}),
    ...(filterDictionarySearch.value?.value ? { translation: filterDictionarySearch.value?.value } : {}),
  });
});

const text = ref<TextSigil[]>([]);

const getSound = (value: number) => dictionary.get(value)?.sound ?? '';

const updateText = (uuid: string, value: number) => {
  const t = text.value.find((t) => t.uuid === uuid);
  if (t) {
    t.value = value;
  } else {
    console.error(`No text part found with uuid ${uuid} for update`);
  }
};

type AddSigilParam = {
    before: string;
    after?: never;
  } | {
    before?: never;
    after: string;
  };

const addSigil = (param?: AddSigilParam) => {
  const uuid = param?.before ?? param?.after;
  if (!uuid) {
    selectSigil(addToText(0));
    return;
  }

  const index = text.value.findIndex((s) => s.uuid === uuid);
  if (index < 0) {
    console.error('Unable to find sigil with provided uuid');
    return;
  }
  selectSigil(addToText(0, index + (param?.after ? 1 : 0)));
}

const addToText = (value: number, index?: number): string => {
  const uuid = newUuid();
  const newSigil = { value, uuid };
  const before = [...text.value];
  if (index === undefined) {
    text.value.push(newSigil);
  } else {
    text.value.splice(index, 0, newSigil);
  }
  console.log({ before, after: [...text.value] });
  return uuid;
}

const removeFromText = (uuid: string) => {
  text.value = text.value.filter((t) => t.uuid !== uuid);
}

const clearText = () => {
  text.value = [];
}

const addToCorpus = () => {
  const sigils = text.value.map(({ value }) => value);
  corpus.set(sigils);
  // add words too
  const words = sigils.join(',')
    .split(/(?:^|,)0(?:,0)*(?:,|$)/)
    .map((w) => w.split(',').map(Number));
  words.forEach((w) => corpus.set(w));
  // console.log({ sigils, words });
};

const filterCorpusSelection = useTemplateRef('filterCorpusSelection');
const filterCorpusWordSentence = useTemplateRef('filterCorpusWordSentence');
const filterCorpusTranslated = useTemplateRef('filterCorpusTranslated');
const filterCorpusSearch = useTemplateRef('filterCorupsSearch');
const filteredCorpus = computed(() => {
  const value = text.value.find(({ uuid }) => uuid === editable.value)?.value;
  const params = {
    ...(filterCorpusSelection.value?.value === 'Yes' ? { value } : {}),
    ...(filterCorpusWordSentence.value?.value === 'Words' ? { type: 'word' as const } : {}),
    ...(filterCorpusWordSentence.value?.value === 'Sentences' ? { type: 'sentence' as const } : {}),
    ...(filterCorpusTranslated.value?.value !== null ? { isTranslated: filterCorpusTranslated.value?.value === 'Yes' } : {}),
    ...(filterCorpusSearch.value?.value ? { translation: filterCorpusSearch.value?.value } : {}),
  };
  return corpus.filter(params);
});
</script>

<template>
  <div id="container">
    <div
      id="text"
      @click.left="deselectSigil"
    >
      <div id="content">
        <div
          v-for="s in text"
          :key="`sigil-${s.uuid}`"
          :class="['sigil-wrapper', { editing: editable === s.uuid }]"
          @click.left.stop="(_: MouseEvent) => selectSigil(s.uuid)"
        >
          <button
            title="Add empty sigil before"
            @click.left.stop="addSigil({ before: s.uuid })"
            class="add before"
          ><PlusIcon /></button>
          <button
            title="Add empty sigil after"
            @click.left.stop="addSigil({ after: s.uuid })"
            class="add after"
          ><PlusIcon /></button>
          <Sigil
            :value="s.value"
            :editable="editable === s.uuid"
            @edited="(v: number) => updateText(s.uuid, v)"
          />
          <div class="sound">{{ s.value ? getSound(s.value) || '&lt;?&gt;' : '' }}</div>
          <div class="buttons">
            <button
              title="Save to dictionary"
              :disabled="!s.value || !!dictionary.get(s.value)"
              @click.left.stop="dictionary.set(s.value, undefined)"
            ><ArrowDownToDotIcon /></button>
            <button
              title="Clear sigil"
              @click.left.stop="updateText(s.uuid, 0)"
            ><EraserIcon /></button>
            <button
              title="Remove sigil from text"
              @click.left.stop="removeFromText(s.uuid)"
              class="danger"
            ><TrashIcon /></button>
          </div>
        </div>
      </div>
      <div class="buttons">
        <button
          title="Add empty sigil to the end"
          @click.left.stop="addSigil()"
        ><PlusIcon /></button>
        <button
          title="Save to the corpus"
          @click.left.stop="addToCorpus()"
        ><ListPlusIcon /></button>
        <button
          title="Clear text"
          @click.left.stop="clearText"
          class="danger"
          ><TrashIcon /></button>
      </div>
    </div>

    <div id="bottom-wrapper">
      <ToolPanel
        :height="200"
        title="Corpus"
      >
        <div class="panel-content">
          <div class="filters">
            <div class="filter">
              <CheckboxToggle
                title="Selection"
                :options="['No', 'Yes']"
                ref="filterCorpusSelection"
              />
            </div>
            <div class="filter">
              <RadioToggle
                title="Type"
                :options="['Words', 'Sentences']"
                ref="filterCorpusWordSentence"
              />
            </div>
            <div class="filter">
              <RadioToggle
                title="Translated"
                :options="['No', 'Yes']"
                ref="filterCorpusTranslated"
              />
            </div>
            <div class="filter">
              <TextInput
                title="Translation"
                ref="filterCorupsSearch"
              />
            </div>
          </div>

          <div id="corpus">
            <div
              v-for="extract in filteredCorpus"
              :key="`extract-${extract.sigils.join()}`"
              class="extract"
            >
              <input
                type="text"
                class="translation"
                :value="extract.translation"
                @focusout="(e: FocusEvent) => corpus.set(extract.sigils, (e.target as HTMLInputElement)?.value)"
                placeholder="Translation"
              />
              <div class="extract-sigils">
                <div
                  v-for="(s, i) in extract.sigils"
                  :key="`extract-${extract.sigils.join()}-${i}`"
                  class="sigil-wrapper"
                >
                  <Sigil :value="s" />
                  <div class="sound">{{ s ? getSound(s) || '&lt;?&gt;' : '' }}</div>
                </div>
              </div>
              <div class="buttons">
                <button
                  @click.left.stop="extract.sigils.forEach((s) => addToText(s))"
                  title="Add extract to text"
                ><ArrowUpFromDotIcon /></button>
                <button
                  title="Remove extract from corpus"
                  @click.left.stop="corpus.unset(extract.sigils)"
                  class="danger"
                  ><TrashIcon /></button>
              </div>
            </div>
          </div>
        </div>
      </ToolPanel>
      
      <ToolPanel
        :height="200"
        title="Dictionary"
      >
        <div class="panel-content">
          <div class="filters">
            <div class="filter">
              <CheckboxToggle
                title="Selection"
                :options="['No', 'Yes']"
                ref="filterDictionarySelection"
              />
            </div>
            <div class="filter">
              <RadioToggle
                title="Translated"
                :options="['No', 'Yes']"
                ref="filterDictionaryTranslated"
              />
            </div>
            <div class="filter">
              <TextInput
                title="Translation"
                ref="filterDictionarySearch"
              />
            </div>
          </div>

          <div id="dictionary">
            <div
              v-for="s in filteredDictionary"
              :key="`dict-${s.value}`"
              class="sigil-wrapper"
            >
              <Sigil :value="s.value" />
              <input
                type="text"
                :value="s.sound"
                @focusout="(e: FocusEvent) => dictionary.set(s.value, (e.target as HTMLInputElement)?.value)"
              />
              <div class="buttons">
                <button
                  :disabled="!editable"
                  @click.left.stop="editable && updateText(editable, s.value)"
                  title="Set current sigil"
                ><ArrowUpFromDotIcon /></button>
                <button
                  title="Remove sigil from dictionary"
                  @click.left.stop="dictionary.unset(s.value)"
                  class="danger"
                  ><TrashIcon /></button>
              </div>
            </div>
          </div>
        </div>
      </ToolPanel>
    </div>
  </div>
</template>

<style>
:root {
  box-sizing: border-box;

  --sp-half: 4px;
  --sp: 8px;
  --sp-double: 16px;
  --sp-triple: 24px;
  --corner: 4px;

  --bg-color: #383831;
  --bg-color-light: #5c5c51;
  --bg-color-dark: #2b2b24;
  
  --bd-color: #b5b5a6;
  
  --fg-color: #e6dada;
  --fg-color-dimmed: #b7adad;

  --input-bg-color: var(--bg-color-dark);
  --input-bg-color-focus: #676767;
  --input-bd-color: #e6dada;
  
  --color: var(--fg-color);

  background-color: var(--bg-color);
  color: var(--color);
  --default-font: 'Manrope Variable', Arial, Tahoma, Geneva, Verdana, sans-serif;
  font-family: var(--default-font);
}

body {
  margin: 0;
}

*, *::before, *::after {
  box-sizing: inherit;
}
    
button {
  border-radius: var(--corner);
  border: 1px solid var(--input-bd-color);
  background-color: var(--input-bg-color);
  aspect-ratio: 1 / 1;

  color: var(--fg-color);
  
  &:not(:disabled):hover {
    background-color: #919191;
  }

  &:disabled {
    color: var(--fg-color-dimmed);
  }

  &.danger {
    --color-danger: #f59b9b;
    color: var(--color-danger);
    border-color: var(--color-danger);
  }
}

textarea,
input[type="text"],
input:not([type]) {
  border-radius: var(--corner);
  border: 1px solid var(--input-bd-color);
  background-color: var(--input-bg-color);
  color: var(--color);
  padding: 4px 8px;
  resize: vertical;
  font-family: var(--default-font);
  font-size: 1rem;

  &::placeholder {
    color: var(--fg-color-dimmed);
  }

  &:focus {
    background-color: var(--input-bg-color-focus);
  }
  &:focus-visible {
    /* Not a good idea to remove it for accessibility reasons, but it *is* ugly */
    /* outline: none; */
    /* prevents the border to expand (remove twice the outline width) */
    outline-offset: -2px;
  }
}

.lucide {
  --icon-size: 1em;
  width: var(--icon-size);
  height: var(--icon-size);
  
  stroke-width: 3px;

  /* color: #e6dada; */

  /* Make the icons vertically aligned with text */
  display: inline-block;
  vertical-align: -0.125em;
  line-height: 0;
}
</style>

<style scoped>
#container {
  height: 100vh;
  max-width: 100vw;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  /* align-items: center; */
  gap: 1rem;
}

#text {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--sp-double);

  width: 100%;
  flex-basis: 0;
  flex-grow: 1;
  overflow-y: auto;

  #content {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: var(--sp);
    padding: 0 var(--sp-triple);
    
    flex-grow: 1;
    width: fit-content;
    
    overflow-y: auto;
  }

  .buttons {
    font-size: 1.4em;

    .lucide-list-plus {
      margin: 0 -.1em 0 .1em;
    }
  }
}

#bottom-wrapper {
  overflow: hidden;

  .panel-content {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .filters {
    display: flex;
    gap: var(--sp-double);
    padding: var(--sp);
    
    /* .filter {} */
  }

  #corpus,
  #dictionary {
    flex-basis: 40px;
    flex-grow: 1;
    overflow-y: auto;
  }

  #corpus {
    display: flex;
    flex-direction: column;
    gap: var(--sp-double);
    
    .extract {
      width: 100%;
      
      input.translation {
        font-weight: 600;
        font-size: 1.2em;
        width: 100%;
        
        &:not(:hover, :focus, :active) {
          border-color: var(--bg-color);
          background: none;
        }
      }
      .extract-sigils {
        width: 100%;
        display: flex;
        overflow-x: auto;
      }
    }
  }

  #dictionary {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: flex-start;

    input {
      width: 100px;
    }
  }

  #corpus.on,
  #dictionary.on {
    display: flex;
  }
}

.sigil-wrapper {
  position: relative;

  display: flex;
  flex-direction: column;
  gap: var(--sp);

  height: fit-content;
  padding: var(--sp);

  border: 1px solid transparent;
  border-radius: var(--corner);

  transition: border .2s, background-color .2s;

  &:hover:not(.editing) {
    background-color: var(--bg-color-dark);
  }

  &.editing {
    background-color: var(--bg-color-light);
    border: 1px solid var(--bd-color);

    .add {
      display: block;
    }
  }

  .add {
    display: none;
    position: absolute;
    top: 50%;
    z-index: 5;

    &.before {
      /* sigil-wrapper.border - content.gap */
      left: calc(-1px - var(--sp-half));
      translate: -50% -50%;
    }

    &.after {
      /* sigil-wrapper.border - content.gap */
      right: calc(-1px - var(--sp-half));
      translate: 50% -50%;
    }
  }

  .sound {
    text-align: center;
    height: 1lh;
  }
}

.buttons {
  display: flex;
  gap: var(--sp-half);
  justify-content: center;
}
</style>
