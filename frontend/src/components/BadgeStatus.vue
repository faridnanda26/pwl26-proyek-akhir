<script setup>
import { computed } from 'vue';
import { LABEL_STATUS } from '../utils/format.js';

const props = defineProps({
  status: {
    type: String,
    required: true,
  },
});

const kelasWarna = computed(() => {
  switch (props.status) {
    case 'menunggu':
      return 'badge-kuning';
    case 'disetujui':
      return 'badge-biru';
    case 'dipinjam':
      return 'badge-ungu';
    case 'selesai':
      return 'badge-hijau';
    case 'dibatalkan':
      return 'badge-merah';
    default:
      return 'badge-abu';
  }
});
</script>

<template>
  <span class="badge" :class="kelasWarna">
    {{ LABEL_STATUS[status] ?? status }}
  </span>
</template>
