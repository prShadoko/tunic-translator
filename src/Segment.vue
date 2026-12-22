<script setup lang="ts">
  import { computed, ref, type ComputedRef } from 'vue';

  export type SegmentType = 'circle' | 'inner' | 'outer';
  export type SegmentPosition =
    | { type: 'circle', rotation?: never }
    | { type: 'inner', rotation: 0 | 1 | 2 | 3 | 4 | 5 }
    | { type: 'outer', rotation: 0 | 1 | 2 | 3 | 4 };
  type Props = SegmentPosition & {
    on?: boolean,
    editable?: boolean,
  };

  const {
    type,
    rotation,
    on = false,
    editable = false,
  }: Props = defineProps<Props>();

  const wide = 50;
  const thin = 10;

  const css: ComputedRef<{ x: string; r: string; w: string; h: string }> = computed(() => {
    if (type === 'inner') {
      return {
        x: `${(wide - thin) / 2}px`,
        // r: `${Math.PI / 6 + rotation * Math.PI / 3}rad`,
        r: `${-(rotation + .5) / 6}turn`,
        w: `${wide}px`,
        h: `${thin}px`,
      };
    }
    if (type === 'outer') {
      return {
        x: `${wide - 1.5 * thin}px`,
        // x: '0px',
        // r: `${(1 + rotation) * Math.PI / 3}rad`,
        r: `${-(rotation + 1) / 6}turn`,
        w: `${thin}px`,
        h: `${wide}px`,
      };
    }
    // type === 'circle'
    return {
      x: `${wide - thin}px`,
      r: `0.25turn`,
      w: `${2 * thin}px`,
      h: `${2 * thin}px`,
    };
  });

  const isOn = ref(on);

  function toggle(event: MouseEvent) {
    if (editable) {
      event.stopPropagation();
      isOn.value = !isOn.value;
    }
  }
</script>

<template>
  <div
    :class="{ segment: true, on: isOn, editable }"
    @click.left.prevent="toggle"
  ></div>
</template>

<style scoped>
  .segment {
    --wide: v-bind(wide);
    --thin: v-bind(thin);
    
    box-sizing: border-box;
    width: v-bind('css.w');
    height: v-bind('css.h');
    border-radius: calc(1px * var(--thin));
    /* border: 1px solid #828273; */
    background-color: #818170;
    position: absolute;
    z-index: 0;

    /* --offset: calc(1px * .5 * (2 * var(--wide) - .5 * var(--thin))); */
    --offset: calc(1px * var(--wide));

    transform:
      /* translate(calc(-50% + var(--wide) + 1.5 * var(--thin)), calc(-50% + var(--wide) + 1.5 * var(--thin))) */
      /* translate(calc(-50% + var(--offset)), calc(-50% + var(--offset))) */
      translate(-50%, -50%)
      /* translateY(var(--offset)) */
      translate(var(--offset), var(--offset))

      rotate(v-bind('css.r'))
      translate(v-bind('css.x'))
    ;
    
    &.editable:hover {
      background-color: #b3ab45;
      z-index: 2;
    }
    
    &.on {
      background-color: #fff565;
      /* background-color: #2c6be0; */
      z-index: 1;

      &:hover {
        background-color: #fffaba;
      }
    }
  }
</style>
