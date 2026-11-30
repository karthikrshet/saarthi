---
name: vue
description: Vue standards
globs: "**/*.vue"
---

# Vue

- `<script setup lang="ts">` with typed `defineProps`/`defineEmits`.
- Logic in composables; components stay presentational where possible.
- Don't destructure reactive objects without `toRefs`.
- Guard browser-only APIs for SSR (Nuxt).
