<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  src: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: 'Perlengkapan outdoor',
  },
  ukuran: {
    type: String,
    default: 'kartu', // kartu | detail | thumbnail | preview
  },
});

const gagalMuat = ref(false);

watch(
  () => props.src,
  () => {
    gagalMuat.value = false;
  },
);
</script>

<template>
  <div class="bingkai-gambar" :class="`ukuran-${ukuran}`">
    <img
      v-if="src && !gagalMuat"
      :src="src"
      :alt="alt"
      loading="lazy"
      @error="gagalMuat = true"
    />
    <div v-else class="placeholder" :title="gagalMuat ? 'URL gambar tidak dapat dimuat' : 'Belum ada gambar'">
      <svg viewBox="0 0 64 48" fill="none" aria-hidden="true">
        <path d="M8 40L24 14l10 15 6-8 16 19H8z" fill="#86efac" />
        <path d="M24 14L14 40h20L24 14z" fill="#15803d" opacity="0.35" />
        <circle cx="48" cy="12" r="5" fill="#fde68a" />
      </svg>
      <span v-if="ukuran !== 'thumbnail'">
        {{ gagalMuat ? 'Gambar gagal dimuat' : 'Belum ada gambar' }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.bingkai-gambar {
  width: 100%;
  background: #f1f5f9;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bingkai-gambar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ukuran-kartu {
  aspect-ratio: 16 / 10;
  border-radius: 8px 8px 0 0;
}

.ukuran-detail {
  aspect-ratio: 4 / 3;
  border-radius: 10px;
  border: 1px solid var(--garis);
}

.ukuran-preview {
  width: 240px;
  max-width: 100%;
  aspect-ratio: 16 / 10;
  border-radius: 8px;
  border: 1px solid var(--garis);
}

.ukuran-thumbnail {
  width: 52px;
  height: 38px;
  border-radius: 6px;
  border: 1px solid var(--garis);
  flex-shrink: 0;
}

.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--teks-sekunder);
  font-size: 0.8rem;
  padding: 8px;
  text-align: center;
}

.placeholder svg {
  width: 44px;
  height: 34px;
}

.ukuran-thumbnail .placeholder {
  padding: 2px;
}

.ukuran-thumbnail .placeholder svg {
  width: 26px;
  height: 20px;
}
</style>
