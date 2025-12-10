<template>
  <div>
    <div class="page-header">
      <div>
        <h2 class="page-title"><i class="bi bi-phone me-2"></i>Devices</h2>
        <p class="page-subtitle">Manage your WhatsApp devices and connections</p>
      </div>
      <button class="btn btn-primary btn-add" @click="showCreateModal = true">
        <i class="bi bi-plus-circle me-2"></i>Add Device
      </button>
    </div>

    <!-- Alert if no API key -->
    <div v-if="!apiKeyStore.hasApiKey" class="alert alert-warning">
      <i class="bi bi-exclamation-triangle me-2"></i>
      You need to generate an API key first.
      <router-link to="/dashboard/api-keys" class="alert-link">
        Go to API Keys
      </router-link>
    </div>

    <!-- Devices List -->
    <div class="row g-3">
      <div v-if="loading" class="col-12 text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>

      <div
        v-for="device in devices"
        :key="device._id"
        class="col-md-6 col-lg-4"
      >
        <div class="device-card">
          <div class="device-card-header">
            <div class="device-icon">
              <i class="bi" :class="isDeviceOnline(device) ? 'bi-phone-fill' : 'bi-phone'"></i>
            </div>
            <span class="device-status" :class="getStatusClass(device)" :data-status="getDeviceStatusText(device).toLowerCase().replace(' ', '-')">
              <span class="status-dot"></span>
              {{ getDeviceStatusText(device) }}
            </span>
          </div>

          <div class="device-card-body">
            <h5 class="device-name">{{ device.name }}</h5>
            <p class="device-phone">
              <i class="bi bi-telephone me-2"></i>
              {{ device.phone || 'Not connected' }}
            </p>
            <div class="device-details">
              <small class="text-muted">
                <i class="bi bi-clock me-1"></i>
                Last seen: {{ formatLastSeen(device.lastSeen) }}
              </small>
            </div>
          </div>

          <div class="device-card-footer">
            <button
              v-if="!isDeviceOnline(device)"
              @click="showQRCode(device)"
              class="btn btn-primary w-100 mb-2"
              :disabled="device.status === 'connecting'"
            >
              <i class="bi bi-qr-code me-2"></i>
              {{ device.status === 'connecting' ? 'Connecting...' : 'Connect Device' }}
            </button>

            <button
              v-else
              @click="selectedDevice = device; showTestModal = true"
              class="btn btn-success w-100 mb-2"
            >
              <i class="bi bi-send me-2"></i>Send Test Message
            </button>

            <div class="btn-group w-100" role="group">
              <button
                @click="refreshDeviceStatus(device)"
                class="btn btn-outline-secondary"
                title="Refresh Status"
              >
                <i class="bi bi-arrow-clockwise"></i>
              </button>
              <button
                @click="confirmDelete(device)"
                class="btn btn-outline-danger flex-grow-1"
              >
                <i class="bi bi-trash me-2"></i>Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!loading && devices.length === 0" class="col-12">
        <div class="text-center py-5 text-muted">
          <i class="bi bi-phone" style="font-size: 3rem"></i>
          <p class="mt-3">No devices yet. Create your first device!</p>
        </div>
      </div>
    </div>

    <!-- Create Device Modal -->
    <div
      class="modal fade"
      :class="{ show: showCreateModal, 'd-block': showCreateModal }"
      tabindex="-1"
      v-if="showCreateModal"
      @click.self="showCreateModal = false"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Create New Device</h5>
            <button
              type="button"
              class="btn-close"
              @click="showCreateModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Device Name</label>
              <input
                v-model="newDeviceName"
                type="text"
                class="form-control"
                placeholder="e.g., My WhatsApp Device"
              />
            </div>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              @click="showCreateModal = false"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-primary"
              @click="createDevice"
              :disabled="creating"
            >
              <span v-if="creating">
                <span class="spinner-border spinner-border-sm me-2"></span>
                Creating...
              </span>
              <span v-else>Create</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- QR Code Modal -->
    <div
      class="modal fade"
      :class="{ show: showQRModal, 'd-block': showQRModal }"
      tabindex="-1"
      v-if="showQRModal"
      @click.self="showQRModal = false"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white">
            <h5 class="modal-title">
              <i class="bi bi-qr-code me-2"></i>Connect WhatsApp Device
            </h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              @click="closeQRModal"
            ></button>
          </div>
          <div class="modal-body text-center">
            <div v-if="loadingQR" class="py-5">
              <div class="spinner-border text-primary" style="width: 3rem; height: 3rem;" role="status">
                <span class="visually-hidden">Loading QR...</span>
              </div>
              <p class="mt-3 text-muted fw-bold">Generating QR Code...</p>
              <p class="text-muted small">This may take a few seconds</p>
            </div>
            <div v-else-if="qrCode">
              <div class="qr-container mb-3">
                <img :src="qrCode" class="img-fluid qr-image" alt="QR Code" />
              </div>
              
              <!-- Status Info -->
              <div class="alert alert-info mb-2">
                <i class="bi bi-activity me-2"></i>
                <small>Waiting for scan... Checking status every 2 seconds</small>
                <div class="spinner-grow spinner-grow-sm ms-2" style="width: 0.5rem; height: 0.5rem;" role="status"></div>
              </div>
              
              <!-- Countdown Timer -->
              <div class="alert alert-warning mb-3">
                <i class="bi bi-clock-history me-2"></i>
                QR code expires in <strong>{{ qrCountdown }}s</strong>
                <div class="progress mt-2" style="height: 5px;">
                  <div 
                    class="progress-bar bg-warning" 
                    :style="{ width: (qrCountdown / 60 * 100) + '%' }"
                  ></div>
                </div>
              </div>
              
              <div class="card border-0 shadow-sm">
                <div class="card-body">
                  <h6 class="card-title text-primary mb-3">
                    <i class="bi bi-phone me-2"></i>How to Connect
                  </h6>
                  
                  <div class="d-flex align-items-start mb-2">
                    <span class="badge bg-primary me-3">1</span>
                    <div>
                      <strong>Open WhatsApp</strong> on your phone
                    </div>
                  </div>
                  
                  <div class="d-flex align-items-start mb-2">
                    <span class="badge bg-primary me-3">2</span>
                    <div>
                      Tap <strong>Menu</strong> (⋮) or <strong>Settings</strong> (⚙️)
                    </div>
                  </div>
                  
                  <div class="d-flex align-items-start mb-2">
                    <span class="badge bg-primary me-3">3</span>
                    <div>
                      Select <strong>Linked Devices</strong>
                    </div>
                  </div>
                  
                  <div class="d-flex align-items-start mb-2">
                    <span class="badge bg-primary me-3">4</span>
                    <div>
                      Tap <strong>"Link a Device"</strong>
                    </div>
                  </div>
                  
                  <div class="d-flex align-items-start">
                    <span class="badge bg-primary me-3">5</span>
                    <div>
                      <strong>Scan this QR code</strong> with your camera
                    </div>
                  </div>
                  
                  <div class="alert alert-success mt-3 mb-0">
                    <i class="bi bi-shield-check me-2"></i>
                    <small>Your connection is encrypted and secure</small>
                  </div>
                </div>
              </div>
              
              <!-- Troubleshooting Accordion -->
              <div class="accordion mt-3" id="troubleshootingAccordion">
                <div class="accordion-item">
                  <h2 class="accordion-header">
                    <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#troubleshooting">
                      <i class="bi bi-question-circle me-2"></i>
                      <small>Having trouble? Click for troubleshooting tips</small>
                    </button>
                  </h2>
                  <div id="troubleshooting" class="accordion-collapse collapse" data-bs-parent="#troubleshootingAccordion">
                    <div class="accordion-body text-start">
                      <h6 class="text-danger">❌ QR scan fails or takes too long?</h6>
                      <ul class="small mb-3">
                        <li>Make sure you have a <strong>stable internet connection</strong></li>
                        <li>Check your phone is connected to <strong>WiFi or mobile data</strong></li>
                        <li>Try <strong>refreshing the QR code</strong> using the button below</li>
                        <li>Close and reopen WhatsApp on your phone</li>
                        <li>Make sure WhatsApp is <strong>up to date</strong></li>
                      </ul>
                      <h6 class="text-warning">⏱️ Connection timing out?</h6>
                      <ul class="small mb-0">
                        <li>First connection can take <strong>10-20 seconds</strong></li>
                        <li>Wait patiently after scanning</li>
                        <li>Don't close this modal until you see success message</li>
                        <li>If it fails, try creating a new device and scan again</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              
              <button 
                class="btn btn-outline-primary btn-sm mt-3"
                @click="loadingQR = true; fetchQRCode(selectedDevice._id).finally(() => { loadingQR = false; startQRRefresh(selectedDevice._id) })"
              >
                <i class="bi bi-arrow-clockwise me-2"></i>Refresh QR Code
              </button>
            </div>
            <div v-else class="py-4">
              <i class="bi bi-exclamation-triangle text-warning" style="font-size: 3rem;"></i>
              <p class="mt-3 text-muted">Failed to generate QR code.</p>
              <button class="btn btn-primary" @click="showQRCode(selectedDevice)">
                <i class="bi bi-arrow-clockwise me-2"></i>Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Test Message Modal -->
    <div
      class="modal fade"
      :class="{ show: showTestModal, 'd-block': showTestModal }"
      tabindex="-1"
      v-if="showTestModal"
      @click.self="showTestModal = false"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Send Test Message</h5>
            <button
              type="button"
              class="btn-close"
              @click="showTestModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Phone Number</label>
              <input
                v-model="testPhone"
                type="text"
                class="form-control"
                placeholder="6281234567890"
              />
              <small class="text-muted">
                Format: country code + number (no + or spaces)
              </small>
            </div>
            <div class="mb-3">
              <label class="form-label">Message</label>
              <textarea
                v-model="testMessage"
                class="form-control"
                rows="3"
                placeholder="Hello from Notix!"
              ></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              @click="showTestModal = false"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-success"
              @click="sendTestMessage"
              :disabled="sending"
            >
              <span v-if="sending">
                <span class="spinner-border spinner-border-sm me-2"></span>
                Sending...
              </span>
              <span v-else>
                <i class="bi bi-send me-2"></i>Send
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal backdrop -->
    <div
      v-if="showCreateModal || showQRModal || showTestModal"
      class="modal-backdrop fade show"
    ></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import { useApiKeyStore } from '../stores/apiKey'
import { showSuccess, showError, showConfirm, showSuccessModal, showWarning } from '../utils/sweetalert'

const apiKeyStore = useApiKeyStore()

const devices = ref([])
const loading = ref(false)
const showCreateModal = ref(false)
const showQRModal = ref(false)
const showTestModal = ref(false)
const newDeviceName = ref('')
const creating = ref(false)
const selectedDevice = ref(null)
const qrCode = ref(null)
const loadingQR = ref(false)
const testPhone = ref('')
const testMessage = ref('Hello from Notix! This is a test message.')
const sending = ref(false)
const qrCountdown = ref(60)
let qrRefreshTimer = null
let qrCountdownInterval = null

const isDeviceOnline = (device) => {
  // Prioritize database status for persistent online state
  // Database status is now the primary source of truth
  if (device.status === 'online') {
    return true;
  }

  if (device.status === 'connecting') {
    return true; // Consider connecting as "online enough" for UI
  }

  // Only use real-time connection as fallback
  if (device.isConnected === true && device.status === 'offline') {
    // Real-time says connected but database says offline
    // This can happen during brief reconnections
    return true;
  }

  // Device has phone number and recently seen (within 5 minutes)
  if (device.phone && device.lastSeen) {
    const timeSinceLastSeen = Date.now() - new Date(device.lastSeen).getTime();
    const fiveMinutes = 5 * 60 * 1000;

    if (timeSinceLastSeen < fiveMinutes) {
      return true; // Recently active
    }
  }

  return false;
}

const getDeviceStatusText = (device) => {
  // Use database status as primary source
  if (device.status === 'connecting') return 'Connecting...'
  if (device.status === 'online') return 'Online'
  if (device.status === 'offline') {
    // Check if recently active
    if (device.phone && device.lastSeen) {
      const timeSinceLastSeen = Date.now() - new Date(device.lastSeen).getTime();
      const fiveMinutes = 5 * 60 * 1000;

      if (timeSinceLastSeen < fiveMinutes) {
        return 'Recently active'
      }
    }
    return 'Offline'
  }

  // Fallback for any other status
  return device.status || 'Offline'
}

const formatLastSeen = (lastSeen) => {
  if (!lastSeen) return 'Never'

  const now = new Date()
  const lastSeenDate = new Date(lastSeen)
  const diffMs = now - lastSeenDate
  const diffMins = Math.floor(diffMs / 60000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} minutes ago`

  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`

  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
}

const getStatusClass = (device) => {
  if (device.status === 'connecting') return 'status-connecting'

  if (isDeviceOnline(device)) {
    if (device.status === 'online') return 'status-online'

    // Check if recently active
    if (device.status === 'offline' && device.phone && device.lastSeen) {
      const timeSinceLastSeen = Date.now() - new Date(device.lastSeen).getTime();
      const fiveMinutes = 5 * 60 * 1000;

      if (timeSinceLastSeen < fiveMinutes) {
        return 'status-recently-active'
      }
    }

    return 'status-online'
  }

  return 'status-offline'
}

const fetchDevices = async () => {
  try {
    loading.value = true
    const response = await api.get('/devices')
    devices.value = response.data.data

    // Add debug logging
    console.log('Devices fetched:', devices.value.map(d => ({
      id: d._id,
      name: d.name,
      status: d.status,
      isConnected: d.isConnected,
      phone: d.phone
    })))
  } catch (error) {
    console.error('Failed to fetch devices:', error)
    showError('Failed to load devices. Please check your API key.')
  } finally {
    loading.value = false
  }
}

const refreshDeviceStatus = async (device) => {
  try {
    const response = await api.get(`/devices/${device._id}`)
    const updatedDevice = response.data.data

    // Update device in array
    const index = devices.value.findIndex(d => d._id === device._id)
    if (index !== -1) {
      devices.value[index] = updatedDevice
    }

    console.log('Device status refreshed:', {
      id: device._id,
      name: device.name,
      status: updatedDevice.status,
      isConnected: updatedDevice.isConnected,
      phone: updatedDevice.phone
    })
  } catch (error) {
    console.error('Failed to refresh device status:', error)
    showError('Failed to refresh device status')
  }
}

const createDevice = async () => {
  if (!newDeviceName.value.trim()) {
    showWarning('Please enter device name')
    return
  }

  try {
    creating.value = true
    await api.post('/devices', { name: newDeviceName.value })
    showCreateModal.value = false
    newDeviceName.value = ''
    showSuccess('Device created successfully!')
    await fetchDevices()
  } catch (error) {
    console.error('Failed to create device:', error)
    showError('Failed to create device. Please try again.')
  } finally {
    creating.value = false
  }
}

const fetchQRCode = async (deviceId) => {
  console.log('📱 Requesting QR code for device:', deviceId)

  try {
    const response = await api.get(`/devices/${deviceId}/qr`)
    qrCode.value = response.data.data.qrCode
    console.log('✅ QR code received, length:', response.data.data.qrCode.length)
    return true
  } catch (error) {
    console.error('❌ Failed to get QR code:', error)
    
    // Handle timeout
    if (error.code === 'ECONNABORTED') {
      console.log('⏰ Request timeout after 30 seconds')
      showError('WhatsApp service is taking too long. This is usually due to slow internet or WhatsApp servers. Please wait and try again.', 'Request Timeout')
      return false
    }
    
    // Handle server errors
    if (error.response?.status === 500) {
      const errorMsg = error.response?.data?.error || 'Server error'
      console.log('🔄 Server error:', errorMsg)
      
      if (errorMsg.includes('timeout') || errorMsg.includes('slow')) {
        showWarning('WhatsApp service is taking longer than expected. First initialization takes 5-10 seconds. Please try again.', 'QR Generation Timeout')
      } else {
        showError(errorMsg, 'Server Error')
      }
      return false
    }
    
    // Handle already connected
    if (error.response?.status === 400 && error.response?.data?.error?.includes('already connected')) {
      showSuccess('Device is already connected! No need to scan QR code again.')
      await fetchDevices()
      return false
    }
    
    // Generic error
    const errorMessage = error.response?.data?.error || error.message
    showError(errorMessage, 'Failed to Get QR Code')
    return false
  }
}

const checkDeviceStatus = async (deviceId) => {
  try {
    const response = await api.get(`/devices/${deviceId}`)
    const device = response.data.data

    console.log('Checking device status:', {
      id: deviceId,
      status: device.status,
      isConnected: device.isConnected,
      phone: device.phone
    })

    // Update device in the main devices array
    const index = devices.value.findIndex(d => d._id === deviceId)
    if (index !== -1) {
      devices.value[index] = device
    }

    // Check if device is truly connected using multiple indicators
    const isOnline = isDeviceOnline(device)

    if (isOnline) {
      console.log('✅ Device connected successfully!')
      stopQRRefresh()
      showQRModal.value = false
      qrCode.value = null

      // Play success sound
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBDGH0fPTgjMGHm7A7+OZURE=')
      audio.volume = 0.5
      audio.play().catch(() => {})

      // Show success notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Device Connected!', {
          body: `${device.name} is now online\nPhone: ${device.phone || 'N/A'}`,
          icon: '/vite.svg'
        })
      }

      // Show success modal
      setTimeout(() => {
        showSuccessModal(
          '🎉 Device Connected!',
          `<div class="text-start">
            <p><strong>Device:</strong> ${device.name}</p>
            <p><strong>Status:</strong> ${getDeviceStatusText(device)}</p>
            <p><strong>Phone:</strong> ${device.phone || 'N/A'}</p>
            <p class="mb-0">Your device is now online and ready to send messages!</p>
          </div>`,
          'Awesome!'
        )
      }, 300)

      // Refresh device list to get updated status
      await fetchDevices()
      return true
    }
    return false
  } catch (error) {
    console.error('Failed to check device status:', error)
    return false
  }
}

const startQRRefresh = (deviceId) => {
  // Clear existing timers
  if (qrRefreshTimer) clearTimeout(qrRefreshTimer)
  if (qrCountdownInterval) clearInterval(qrCountdownInterval)
  
  // Reset countdown
  qrCountdown.value = 60
  
  // Start countdown and status checking
  qrCountdownInterval = setInterval(async () => {
    qrCountdown.value--
    
    // Check device status every 2 seconds for faster detection
    if (qrCountdown.value % 2 === 0) {
      const isConnected = await checkDeviceStatus(deviceId)
      if (isConnected) return
    }
    
    if (qrCountdown.value <= 0) {
      // Auto refresh QR code
      console.log('⏰ QR expired, refreshing...')
      qrCountdown.value = 60
      loadingQR.value = true
      fetchQRCode(deviceId).finally(() => {
        loadingQR.value = false
      })
    }
  }, 1000)
  
  // Set timer for next refresh
  qrRefreshTimer = setTimeout(() => {
    if (showQRModal.value) {
      loadingQR.value = true
      fetchQRCode(deviceId).finally(() => {
        loadingQR.value = false
        if (showQRModal.value) {
          startQRRefresh(deviceId)
        }
      })
    }
  }, 60000)
}

const stopQRRefresh = () => {
  if (qrRefreshTimer) {
    clearTimeout(qrRefreshTimer)
    qrRefreshTimer = null
  }
  if (qrCountdownInterval) {
    clearInterval(qrCountdownInterval)
    qrCountdownInterval = null
  }
}

const showQRCode = async (device) => {
  selectedDevice.value = device
  showQRModal.value = true
  loadingQR.value = true
  qrCode.value = null

  const success = await fetchQRCode(device._id)
  loadingQR.value = false
  
  if (success) {
    // Start auto-refresh
    startQRRefresh(device._id)
  }
}

const closeQRModal = () => {
  showQRModal.value = false
  stopQRRefresh()
  qrCode.value = null
  selectedDevice.value = null
}

const sendTestMessage = async () => {
  if (!testPhone.value || !testMessage.value) {
    showWarning('Please fill in all fields')
    return
  }

  try {
    sending.value = true
    await api.post('/messages/send', {
      deviceId: selectedDevice.value._id,
      phone: testPhone.value,
      message: testMessage.value
    })
    showSuccess('Message sent successfully!')
    showTestModal.value = false
    testPhone.value = ''
    testMessage.value = 'Hello from Notix! This is a test message.'
  } catch (error) {
    console.error('Failed to send message:', error)
    showError(error.response?.data?.error || error.message, 'Failed to Send Message')
  } finally {
    sending.value = false
  }
}

const confirmDelete = async (device) => {
  const result = await showConfirm(
    'Delete Device?',
    `Are you sure you want to delete "${device.name}"? This action cannot be undone.`,
    'Yes, delete it!'
  )
  
  if (!result.isConfirmed) return

  try {
    await api.delete(`/devices/${device._id}`)
    showSuccess('Device deleted successfully')
    await fetchDevices()
  } catch (error) {
    console.error('Failed to delete device:', error)
    showError('Failed to delete device. Please try again.')
  }
}

onMounted(() => {
  if (apiKeyStore.hasApiKey) {
    fetchDevices()
  }
  
  // Request notification permission
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission()
  }
})

// Auto refresh devices every 15 seconds for better status updates
let refreshInterval
onMounted(() => {
  refreshInterval = setInterval(() => {
    if (apiKeyStore.hasApiKey && !showQRModal.value) {
      fetchDevices()
    }
  }, 15000) // Reduced from 30s to 15s for better UX
})

import { onUnmounted } from 'vue'
onUnmounted(() => {
  if (refreshInterval) clearInterval(refreshInterval)
  stopQRRefresh()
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

/* Device Card */
.device-card {
  background: white;
  border-radius: 15px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.device-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.device-card-header {
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.device-icon {
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
}

.device-status {
  background: rgba(255, 255, 255, 0.9);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.device-status.status-online .status-dot {
  background: var(--success-color);
}

.device-status.status-offline .status-dot {
  background: var(--text-secondary);
}

.device-status.status-connecting .status-dot {
  background: var(--warning-color);
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.device-card-body {
  padding: 1.5rem;
  flex-grow: 1;
}

.device-name {
  color: var(--text-primary);
  font-weight: 700;
  font-size: 1.25rem;
  margin-bottom: 0.75rem;
}

.device-phone {
  color: var(--text-secondary);
  margin: 0 0 0.5rem 0;
  font-size: 0.95rem;
}

.device-details {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid #f0f0f0;
}

.device-card-footer {
  padding: 1.5rem;
  background: var(--bg-main);
  border-top: 1px solid #ecf0f1;
}

/* Status Classes */
.status-online {
  color: var(--success-color);
}

.status-offline {
  color: var(--text-secondary);
}

.status-connecting {
  color: var(--warning-color);
}

.status-recently-active {
  color: var(--info-color);
}

/* Add indicator for recently active devices */
.device-status[data-status="recently-active"] .status-dot {
  background: var(--info-color);
  animation: pulse-slow 3s infinite;
}

@keyframes pulse-slow {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 1;
  }
}

/* Modal Styles */
.modal.show {
  background-color: rgba(0, 0, 0, 0.5);
}

.qr-container {
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  display: inline-block;
}

.qr-image {
  max-width: 300px;
  border-radius: 5px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 1rem;
  }

  .btn-add {
    width: 100%;
  }

  .device-card {
    margin-bottom: 1rem;
  }

  .qr-image {
    max-width: 250px;
  }

  .modal-dialog {
    margin: 1rem;
  }
}

@media (max-width: 576px) {
  .page-title {
    font-size: 1.5rem;
  }

  .device-name {
    font-size: 1.1rem;
  }

  .qr-image {
    max-width: 200px;
  }
}
</style>
