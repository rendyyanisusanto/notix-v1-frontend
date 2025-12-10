<template>
  <div v-if="!clerkLoaded" class="min-vh-100 d-flex align-items-center justify-content-center">
    <div class="text-center">
      <div class="spinner-border text-success mb-3" style="width: 3rem; height: 3rem;" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="text-muted">Loading Notix...</p>
    </div>
  </div>
  <router-view v-else />
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useApiKeyStore } from './stores/apiKey'
import { useAuth } from '@clerk/vue'

const apiKeyStore = useApiKeyStore()
const { isLoaded } = useAuth()
const clerkLoaded = ref(false)

onMounted(() => {
  apiKeyStore.loadApiKey()
  
  // Wait for Clerk to load
  const checkLoaded = setInterval(() => {
    if (isLoaded.value) {
      clerkLoaded.value = true
      clearInterval(checkLoaded)
    }
  }, 100)
  
  // Timeout after 5 seconds
  setTimeout(() => {
    clerkLoaded.value = true
    clearInterval(checkLoaded)
  }, 5000)
})
</script>
