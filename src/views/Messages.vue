<template>
  <div>
    <h2 class="mb-4"><i class="bi bi-chat-dots me-2"></i>Messages</h2>

    <!-- Device selector -->
    <div class="card mb-4">
      <div class="card-body">
        <label class="form-label">Select Device</label>
        <select v-model="selectedDeviceId" class="form-select" @change="fetchLogs">
          <option value="">-- Select a device --</option>
          <option v-for="device in devices" :key="device._id" :value="device._id">
            {{ device.name }} ({{ device.phone || 'Not connected' }})
          </option>
        </select>
      </div>
    </div>

    <!-- Message logs -->
    <div v-if="selectedDeviceId" class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="mb-0">Message Logs</h5>
        <button @click="fetchLogs" class="btn btn-sm btn-outline-primary">
          <i class="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>
      <div class="card-body">
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>

        <div v-else-if="logs.length === 0" class="text-center py-5 text-muted">
          <i class="bi bi-chat-dots" style="font-size: 3rem"></i>
          <p class="mt-3">No messages yet</p>
        </div>

        <div v-else class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th style="width: 10%">Direction</th>
                <th style="width: 20%">Phone</th>
                <th>Message</th>
                <th style="width: 15%">Status</th>
                <th style="width: 20%">Time</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in logs" :key="log._id">
                <td>
                  <span
                    :class="
                      log.direction === 'out'
                        ? 'badge bg-primary'
                        : 'badge bg-success'
                    "
                  >
                    <i
                      :class="
                        log.direction === 'out'
                          ? 'bi bi-arrow-up'
                          : 'bi bi-arrow-down'
                      "
                    ></i>
                    {{ log.direction === 'out' ? 'Outgoing' : 'Incoming' }}
                  </span>
                </td>
                <td class="font-monospace small">{{ formatPhone(log.phone) }}</td>
                <td>
                  <span v-if="log.messageType !== 'text'" class="badge bg-info me-2">
                    {{ log.messageType }}
                  </span>
                  {{ log.message || '(Media message)' }}
                </td>
                <td>
                  <span :class="getStatusClass(log.status)">
                    {{ log.status }}
                  </span>
                </td>
                <td class="small text-muted">
                  {{ formatDate(log.createdAt) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-5 text-muted">
      <i class="bi bi-phone" style="font-size: 3rem"></i>
      <p class="mt-3">Please select a device to view messages</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'

const devices = ref([])
const selectedDeviceId = ref('')
const logs = ref([])
const loading = ref(false)

const fetchDevices = async () => {
  try {
    const response = await api.get('/devices')
    devices.value = response.data.data
  } catch (error) {
    console.error('Failed to fetch devices:', error)
  }
}

const fetchLogs = async () => {
  if (!selectedDeviceId.value) return

  try {
    loading.value = true
    const response = await api.get(`/messages/logs/${selectedDeviceId.value}?limit=50`)
    logs.value = response.data.data
  } catch (error) {
    console.error('Failed to fetch logs:', error)
    alert('Failed to load message logs')
  } finally {
    loading.value = false
  }
}

const getStatusClass = (status) => {
  const classes = {
    sent: 'badge bg-primary',
    delivered: 'badge bg-success',
    read: 'badge bg-info',
    failed: 'badge bg-danger'
  }
  return classes[status] || 'badge bg-secondary'
}

const formatPhone = (phone) => {
  // Remove @s.whatsapp.net suffix
  return phone.replace('@s.whatsapp.net', '').replace('@g.us', ' (Group)')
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
  fetchDevices()
})
</script>
