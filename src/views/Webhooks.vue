<template>
  <div>
    <h2 class="mb-4"><i class="bi bi-link-45deg me-2"></i>Webhooks</h2>

    <!-- Device selector -->
    <div class="card mb-4">
      <div class="card-body">
        <label class="form-label">Select Device</label>
        <select v-model="selectedDeviceId" class="form-select" @change="fetchWebhook">
          <option value="">-- Select a device --</option>
          <option v-for="device in devices" :key="device._id" :value="device._id">
            {{ device.name }} ({{ device.phone || 'Not connected' }})
          </option>
        </select>
      </div>
    </div>

    <!-- Webhook configuration -->
    <div v-if="selectedDeviceId" class="card">
      <div class="card-header">
        <h5 class="mb-0">Webhook Configuration</h5>
      </div>
      <div class="card-body">
        <div class="mb-3">
          <label class="form-label">Webhook URL</label>
          <div class="input-group">
            <input
              v-model="webhookUrl"
              type="url"
              class="form-control"
              placeholder="https://your-domain.com/webhook"
            />
            <button
              @click="saveWebhook"
              class="btn btn-primary"
              :disabled="saving"
            >
              <span v-if="saving">
                <span class="spinner-border spinner-border-sm me-2"></span>
                Saving...
              </span>
              <span v-else>
                <i class="bi bi-check-circle me-2"></i>Save
              </span>
            </button>
          </div>
          <small class="text-muted">
            Your webhook URL will receive POST requests when events occur
          </small>
        </div>

        <div v-if="currentWebhook" class="alert alert-success">
          <i class="bi bi-check-circle me-2"></i>
          Webhook is active: <code>{{ currentWebhook }}</code>
        </div>

        <div v-if="currentWebhook" class="mt-3">
          <button @click="removeWebhook" class="btn btn-outline-danger btn-sm">
            <i class="bi bi-trash me-2"></i>Remove Webhook
          </button>
        </div>
      </div>
    </div>

    <!-- Webhook events info -->
    <div class="card mt-4">
      <div class="card-header">
        <h5 class="mb-0">Webhook Events</h5>
      </div>
      <div class="card-body">
        <p class="text-muted">
          Your webhook will receive POST requests with the following event types:
        </p>

        <div class="table-responsive">
          <table class="table table-sm">
            <thead>
              <tr>
                <th>Event</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>message_in</code></td>
                <td>When a message is received</td>
              </tr>
              <tr>
                <td><code>group_joined</code></td>
                <td>When device joins a group</td>
              </tr>
              <tr>
                <td><code>media_received</code></td>
                <td>When media (image, video, etc.) is received</td>
              </tr>
              <tr>
                <td><code>device_status_change</code></td>
                <td>When device status changes</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h6 class="mt-4">Example Payload:</h6>
        <pre class="bg-light p-3 rounded"><code>{
  "event": "message_in",
  "deviceId": "device_id",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "data": {
    "from": "6281234567890@s.whatsapp.net",
    "messageId": "msg_id",
    "message": {...},
    "timestamp": 1234567890
  }
}</code></pre>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'

const devices = ref([])
const selectedDeviceId = ref('')
const webhookUrl = ref('')
const currentWebhook = ref(null)
const saving = ref(false)

const fetchDevices = async () => {
  try {
    const response = await api.get('/devices')
    devices.value = response.data.data
  } catch (error) {
    console.error('Failed to fetch devices:', error)
  }
}

const fetchWebhook = async () => {
  if (!selectedDeviceId.value) return

  try {
    const response = await api.get(`/webhooks/${selectedDeviceId.value}`)
    currentWebhook.value = response.data.data.webhookUrl
    webhookUrl.value = currentWebhook.value || ''
  } catch (error) {
    console.error('Failed to fetch webhook:', error)
  }
}

const saveWebhook = async () => {
  if (!webhookUrl.value.trim()) {
    alert('Please enter webhook URL')
    return
  }

  try {
    saving.value = true
    await api.post('/webhooks/register', {
      deviceId: selectedDeviceId.value,
      webhookUrl: webhookUrl.value
    })
    currentWebhook.value = webhookUrl.value
    alert('Webhook saved successfully!')
  } catch (error) {
    console.error('Failed to save webhook:', error)
    alert('Failed to save webhook: ' + (error.response?.data?.error || error.message))
  } finally {
    saving.value = false
  }
}

const removeWebhook = async () => {
  if (!confirm('Remove webhook?')) return

  try {
    await api.delete(`/webhooks/${selectedDeviceId.value}`)
    currentWebhook.value = null
    webhookUrl.value = ''
    alert('Webhook removed successfully!')
  } catch (error) {
    console.error('Failed to remove webhook:', error)
    alert('Failed to remove webhook')
  }
}

onMounted(() => {
  fetchDevices()
})
</script>
