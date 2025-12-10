import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUser } from '@clerk/vue'

export const useApiKeyStore = defineStore('apiKey', () => {
  const { user } = useUser()
  const apiKeys = ref([])
  const currentApiKey = ref(null)
  const loading = ref(false)
  const error = ref(null)

  const hasApiKey = computed(() => apiKeys.value.length > 0 || !!currentApiKey.value)

  function setApiKey(key) {
    console.log('✅ Setting API Key:', key ? `${key.substring(0, 10)}...` : 'null')
    currentApiKey.value = key
    localStorage.setItem('notix_api_key', key)
    console.log('💾 Saved to localStorage')
  }

  function loadApiKey() {
    const saved = localStorage.getItem('notix_api_key')
    console.log('📥 Loading API Key from localStorage:', saved ? `${saved.substring(0, 10)}...` : 'NOT FOUND')
    if (saved) {
      currentApiKey.value = saved
    }
  }

  function clearApiKey() {
    currentApiKey.value = null
    localStorage.removeItem('notix_api_key')
  }

  return {
    apiKeys,
    currentApiKey,
    loading,
    error,
    hasApiKey,
    setApiKey,
    loadApiKey,
    clearApiKey
  }
})
