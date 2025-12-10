<template>
  <div>
    <div class="page-header">
      <div>
        <h2 class="page-title"><i class="bi bi-key me-2"></i>API Keys</h2>
        <p class="page-subtitle">Generate and manage your API authentication keys</p>
      </div>
      <button class="btn btn-primary btn-add" @click="generateApiKey">
        <i class="bi bi-plus-circle me-2"></i>Generate New Key
      </button>
    </div>

    <!-- Info Alert -->
    <div class="alert alert-info mb-4">
      <i class="bi bi-info-circle me-2"></i>
      API keys are used to authenticate requests to the Notix API. Keep them secure and never share them publicly.
    </div>

    <!-- Active API Key -->
    <div v-if="apiKeyStore.currentApiKey" class="card mb-4 border-success">
      <div class="card-header bg-success text-white">
        <i class="bi bi-check-circle me-2"></i>Active API Key
      </div>
      <div class="card-body">
        <div class="input-group">
          <input
            :type="showKey ? 'text' : 'password'"
            :value="apiKeyStore.currentApiKey"
            class="form-control font-monospace"
            readonly
          />
          <button
            @click="showKey = !showKey"
            class="btn btn-outline-secondary"
            type="button"
          >
            <i :class="showKey ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
          </button>
          <button
            @click="copyToClipboard(apiKeyStore.currentApiKey)"
            class="btn btn-outline-primary"
            type="button"
          >
            <i class="bi bi-clipboard"></i> Copy
          </button>
        </div>
        <small class="text-muted d-block mt-2">
          This key is being used for API requests
        </small>
      </div>
    </div>

    <!-- API Keys List -->
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="mb-0">Your API Keys</h5>
        <button @click="fetchApiKeys" class="btn btn-sm btn-outline-primary">
          <i class="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>
      <div class="card-body">
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>

        <div v-else-if="apiKeys.length === 0" class="text-center py-5 text-muted">
          <i class="bi bi-key" style="font-size: 3rem"></i>
          <p class="mt-3">No API keys yet. Generate your first key to get started!</p>
        </div>

        <div v-else class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Last Used</th>
                <th>Created</th>
                <th style="width: 150px">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="key in apiKeys" :key="key._id">
                <td>{{ key.name }}</td>
                <td>
                  <span
                    :class="key.active ? 'badge bg-success' : 'badge bg-secondary'"
                  >
                    {{ key.active ? 'Active' : 'Revoked' }}
                  </span>
                </td>
                <td class="text-muted small">
                  {{ key.lastUsedAt ? formatDate(key.lastUsedAt) : 'Never' }}
                </td>
                <td class="text-muted small">{{ formatDate(key.createdAt) }}</td>
                <td>
                  <button
                    v-if="key.active"
                    @click="revokeKey(key)"
                    class="btn btn-sm btn-outline-warning me-1"
                    title="Revoke"
                  >
                    <i class="bi bi-x-circle"></i>
                  </button>
                  <button
                    @click="deleteKey(key)"
                    class="btn btn-sm btn-outline-danger"
                    title="Delete"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Generate Key Modal -->
    <div
      class="modal fade"
      :class="{ show: showGenerateModal, 'd-block': showGenerateModal }"
      tabindex="-1"
      v-if="showGenerateModal"
      @click.self="closeGenerateModal"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Generate New API Key</h5>
            <button
              type="button"
              class="btn-close"
              @click="closeGenerateModal"
            ></button>
          </div>
          <div class="modal-body">
            <div v-if="!newApiKey" class="mb-3">
              <label class="form-label">Key Name</label>
              <input
                v-model="newKeyName"
                type="text"
                class="form-control"
                placeholder="e.g., Production Key"
              />
            </div>

            <div v-if="newApiKey" class="alert alert-warning">
              <strong>
                <i class="bi bi-exclamation-triangle me-2"></i>
                Save this key now!
              </strong>
              <p class="mb-2">You won't be able to see it again.</p>
              <div class="input-group mt-3">
                <input
                  type="text"
                  :value="newApiKey"
                  class="form-control font-monospace"
                  readonly
                />
                <button
                  @click="copyToClipboard(newApiKey)"
                  class="btn btn-primary"
                  type="button"
                >
                  <i class="bi bi-clipboard"></i> Copy
                </button>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button
              v-if="!newApiKey"
              type="button"
              class="btn btn-secondary"
              @click="closeGenerateModal"
            >
              Cancel
            </button>
            <button
              v-if="!newApiKey"
              type="button"
              class="btn btn-success"
              @click="confirmGenerate"
              :disabled="generating"
            >
              <span v-if="generating">
                <span class="spinner-border spinner-border-sm me-2"></span>
                Generating...
              </span>
              <span v-else>Generate</span>
            </button>
            <button
              v-if="newApiKey"
              type="button"
              class="btn btn-primary"
              @click="useThisKey"
            >
              Use This Key
            </button>
            <button
              v-if="newApiKey"
              type="button"
              class="btn btn-secondary"
              @click="closeGenerateModal"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal backdrop -->
    <div v-if="showGenerateModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import { useApiKeyStore } from '../stores/apiKey'
import { showSuccess, showError, showConfirm } from '../utils/sweetalert'

const apiKeyStore = useApiKeyStore()

const apiKeys = ref([])
const loading = ref(false)
const showGenerateModal = ref(false)
const newKeyName = ref('My API Key')
const newApiKey = ref(null)
const generating = ref(false)
const showKey = ref(false)

const fetchApiKeys = async () => {
  try {
    loading.value = true
    const response = await api.get('/apikeys')
    apiKeys.value = response.data.data
  } catch (error) {
    console.error('Failed to fetch API keys:', error)
    showError('Failed to load API keys')
  } finally {
    loading.value = false
  }
}

const generateApiKey = () => {
  showGenerateModal.value = true
  newApiKey.value = null
  newKeyName.value = 'My API Key'
}

const confirmGenerate = async () => {
  if (!newKeyName.value.trim()) {
    alert('Please enter a key name')
    return
  }

  try {
    generating.value = true
    const response = await api.post('/apikeys/generate', {
      name: newKeyName.value
    })
    newApiKey.value = response.data.data.apiKey
    await fetchApiKeys()
  } catch (error) {
    console.error('Failed to generate API key:', error)
    alert('Failed to generate API key')
  } finally {
    generating.value = false
  }
}

const useThisKey = () => {
  apiKeyStore.setApiKey(newApiKey.value)
  alert('API key activated! You can now use it to make API requests.')
  closeGenerateModal()
}

const closeGenerateModal = () => {
  showGenerateModal.value = false
  newApiKey.value = null
}

const revokeKey = async (key) => {
  const result = await showConfirm(
    'Revoke API Key?',
    `Are you sure you want to revoke "${key.name}"? It will no longer work for API requests.`,
    'Yes, revoke it!'
  )
  
  if (!result.isConfirmed) return

  try {
    await api.patch(`/apikeys/${key._id}/revoke`)
    await fetchApiKeys()
    showSuccess('API key revoked successfully')
  } catch (error) {
    console.error('Failed to revoke key:', error)
    showError('Failed to revoke API key')
  }
}

const deleteKey = async (key) => {
  const result = await showConfirm(
    'Delete API Key?',
    `Are you sure you want to delete "${key.name}"? This action cannot be undone.`,
    'Yes, delete it!'
  )
  
  if (!result.isConfirmed) return

  try {
    await api.delete(`/apikeys/${key._id}`)
    await fetchApiKeys()
    
    // If deleted key was the active one, clear it
    if (apiKeyStore.currentApiKey === key.apiKey) {
      apiKeyStore.clearApiKey()
    }
    
    showSuccess('API key deleted successfully')
  } catch (error) {
    console.error('Failed to delete key:', error)
    showError('Failed to delete API key')
  }
}

const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    showSuccess('Copied to clipboard!')
  } catch (error) {
    console.error('Failed to copy:', error)
    showError('Failed to copy to clipboard')
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchApiKeys()
})
</script>

<style scoped>
/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--primary-color);
}

.page-title {
  color: var(--text-primary);
  font-weight: 700;
  margin: 0;
}

.page-subtitle {
  color: var(--text-secondary);
  margin: 0.25rem 0 0 0;
  font-size: 0.95rem;
}

.btn-add {
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
  transition: all 0.3s ease;
}

.btn-add:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(52, 152, 219, 0.4);
}

.modal.show {
  background-color: rgba(0, 0, 0, 0.5);
}

.card {
  border-radius: 15px;
  border: none;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.card-header {
  border-radius: 15px 15px 0 0 !important;
  font-weight: 600;
}

.alert {
  border-radius: 12px;
  border: none;
}
</style>
