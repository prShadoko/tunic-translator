<script setup lang="ts">
  import Segment, { type SegmentPosition } from './Segment.vue';

  const InnerTopRight =      0b000000000001;
  const InnerTopCenter =     0b000000000010;
  const InnerTopLeft =       0b000000000100;
  const InnerBottomLeft =    0b000000001000;
  const InnerBottomCenter =  0b000000010000;
  const InnerBottomRight =   0b000000100000;
  const OuterTopRight =      0b000001000000;
  const OuterTopLeft =       0b000010000000;
  const OuterCenterLeft =    0b000100000000;
  const OuterBottomLeft =    0b001000000000;
  const OuterBottomRight =   0b010000000000;
  const OuterBottomRing =    0b100000000000;

  type SegmentDefinition = { value: number } & SegmentPosition;

  const segments: SegmentDefinition[] = [
    { value: InnerTopRight, type: 'inner' as const, rotation: 0 as const },
    { value: InnerTopCenter, type: 'inner' as const, rotation: 1 as const },
    { value: InnerTopLeft, type: 'inner' as const, rotation: 2 as const },
    { value: InnerBottomLeft, type: 'inner' as const, rotation: 3 as const },
    { value: InnerBottomCenter, type: 'inner' as const, rotation: 4 as const },
    { value: InnerBottomRight, type: 'inner' as const, rotation: 5 as const },
    { value: OuterTopRight, type: 'outer' as const, rotation: 0 as const },
    { value: OuterTopLeft, type: 'outer' as const, rotation: 1 as const },
    { value: OuterCenterLeft, type: 'outer' as const, rotation: 2 as const },
    { value: OuterBottomLeft, type: 'outer' as const, rotation: 3 as const },
    { value: OuterBottomRight, type: 'outer' as const, rotation: 4 as const },
    { value: OuterBottomRing, type: 'circle' as const },
  ];

  type Props = {
    editable?: boolean;
    value?: number;
  };

  const {
    editable = false,
    value = 0,
  } = defineProps<Props>();

  const emit = defineEmits(['edited']);

  const onSegmentClick = (segmentValue: number) => {
    if (editable) {
      emit('edited', value ^ segmentValue);
    }
  };
</script>

<template>
  <div>
    <div class="sigil">
      <Segment
        :key="value"
        v-for="{ value: v, ...s } in segments"
        v-bind="s"
        :editable
        :on="(value & v) != 0"
        @click="onSegmentClick(v)"
        class="segment"
      />
    </div>
  </div>
</template>

<style scoped>
.sigil {
  margin: auto;
  width: 100px;
  height: 100px;
  /* background-color: aquamarine; */
  position: relative;
}
</style>
