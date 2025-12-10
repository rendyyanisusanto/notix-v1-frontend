<template>
  <div class="campaigns-page">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h2><i class="bi bi-megaphone-fill me-2"></i>Campaigns (Blast)</h2>
        <p class="text-muted">Send bulk messages to multiple contacts</p>
      </div>
      <button class="btn btn-primary" @click="showCreateModal">
        <i class="bi bi-plus-lg me-1"></i> New Campaign
      </button>
    </div>

    <!-- Campaigns Grid -->
    <div class="campaigns-grid" v-if="campaigns.length > 0">
      <div
        v-for="campaign in campaigns"
        :key="campaign._id"
        class="campaign-card card"
      >
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h5 class="campaign-name mb-1">{{ campaign.name }}</h5>
              <small class="text-muted">
                <i class="bi bi-phone me-1"></i>{{ campaign.deviceId?.name || 'Unknown Device' }}
              </small>
            </div>
            <span
              class="badge"
              :class="{
                'bg-secondary': campaign.status === 'draft',
                'bg-info': campaign.status === 'scheduled',
                'bg-primary': campaign.status === 'running',
                'bg-success': campaign.status === 'completed',
                'bg-warning': campaign.status === 'paused',
                'bg-danger': campaign.status === 'cancelled',
              }"
            >
              {{ campaign.status.toUpperCase() }}
            </span>
          </div>

          <!-- Stats -->
          <div class="campaign-stats mb-3">
            <div class="stat-item">
              <small class="text-muted">Total</small>
              <strong>{{ campaign.stats.total }}</strong>
            </div>
            <div class="stat-item">
              <small class="text-success">Sent</small>
              <strong class="text-success">{{ campaign.stats.sent }}</strong>
            </div>
            <div class="stat-item">
              <small class="text-warning">Pending</small>
              <strong class="text-warning">{{ campaign.stats.pending }}</strong>
            </div>
            <div class="stat-item">
              <small class="text-danger">Failed</small>
              <strong class="text-danger">{{ campaign.stats.failed }}</strong>
            </div>
          </div>

          <!-- Progress Bar -->
          <div class="progress mb-3" style="height: 8px;">
            <div
              class="progress-bar bg-success"
              :style="{ width: ((campaign.stats.sent / campaign.stats.total) * 100) + '%' }"
            ></div>
            <div
              class="progress-bar bg-danger"
              :style="{ width: ((campaign.stats.failed / campaign.stats.total) * 100) + '%' }"
            ></div>
          </div>

          <!-- Actions -->
          <div class="d-flex gap-2">
            <button
              v-if="campaign.status === 'draft' || campaign.status === 'scheduled'"
              class="btn btn-sm btn-success"
              @click="startCampaign(campaign)"
            >
              <i class="bi bi-play-fill"></i> Start
            </button>
            <button
              v-if="campaign.status === 'running'"
              class="btn btn-sm btn-warning"
              @click="pauseCampaign(campaign)"
            >
              <i class="bi bi-pause-fill"></i> Pause
            </button>
            <button
              v-if="campaign.status === 'paused'"
              class="btn btn-sm btn-success"
              @click="resumeCampaign(campaign)"
            >
              <i class="bi bi-play-fill"></i> Resume
            </button>
            <button
              v-if="campaign.status === 'running' || campaign.status === 'paused'"
              class="btn btn-sm btn-danger"
              @click="cancelCampaign(campaign)"
            >
              <i class="bi bi-x-circle"></i> Cancel
            </button>
            <button
              class="btn btn-sm btn-outline-primary"
              @click="viewCampaignDetails(campaign)"
            >
              <i class="bi bi-eye"></i> Details
            </button>
            <button
              v-if="campaign.status !== 'running' && campaign.status !== 'paused'"
              class="btn btn-sm btn-outline-danger"
              @click="deleteCampaign(campaign)"
            >
              <i class="bi bi-trash"></i> Delete
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state card">
      <div class="card-body text-center py-5">
        <i class="bi bi-megaphone display-1 text-muted mb-3"></i>
        <h4>No campaigns yet</h4>
        <p class="text-muted">Create your first blast campaign</p>
        <button class="btn btn-primary mt-3" @click="showCreateModal">
          <i class="bi bi-plus-lg me-1"></i> New Campaign
        </button>
      </div>
    </div>

    <!-- Create Campaign Modal -->
    <div class="modal fade" id="createCampaignModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Create New Campaign</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveCampaign">
              <div class="mb-3">
                <label class="form-label">Campaign Name *</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="campaignForm.name"
                  required
                  placeholder="e.g., Promo Akhir Tahun"
                />
              </div>

              <div class="mb-3">
                <label class="form-label">Select Device *</label>
                <select class="form-select" v-model="campaignForm.deviceId" required>
                  <option value="">Choose device...</option>
                  <option
                    v-for="device in devices"
                    :key="device._id"
                    :value="device._id"
                  >
                    {{ device.name }} ({{ device.status }})
                  </option>
                </select>
                <small class="text-muted">All devices can be selected</small>
              </div>

              <div class="mb-3">
                <label class="form-label">Message Type *</label>
                <select class="form-select" v-model="campaignForm.messageType">
                  <option value="text">Text Only</option>
                  <option value="image">Image with Caption</option>
                  <option value="document">Document with Caption</option>
                  <option value="video">Video with Caption</option>
                </select>
              </div>

              <div class="mb-3" v-if="campaignForm.messageType !== 'text'">
                <label class="form-label">Media URL *</label>
                <input
                  type="url"
                  class="form-control"
                  v-model="campaignForm.mediaUrl"
                  placeholder="https://example.com/image.jpg"
                  :required="campaignForm.messageType !== 'text'"
                />
              </div>

              <div class="mb-3">
                <label class="form-label">Message *</label>
                <textarea
                  class="form-control"
                  v-model="campaignForm.message"
                  rows="4"
                  required
                  placeholder="Type your message here..."
                ></textarea>
                <small class="text-muted">{{ campaignForm.message.length }} characters</small>
              </div>

              <div class="mb-3">
                <label class="form-label">Select Contacts *</label>
                <div class="contact-selection">
                  <div class="mb-2">
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-primary me-2"
                      @click="selectAllContacts"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-secondary"
                      @click="clearContactSelection"
                    >
                      Clear Selection
                    </button>
                    <span class="ms-3 text-muted">
                      {{ selectedContactIds.length }} selected
                    </span>
                  </div>
                  <div class="contacts-list">
                    <label
                      v-for="contact in contacts"
                      :key="contact._id"
                      class="contact-item"
                    >
                      <input
                        type="checkbox"
                        :value="contact._id"
                        v-model="selectedContactIds"
                      />
                      <div class="contact-info-item">
                        <strong>{{ contact.name }}</strong>
                        <small class="text-muted">{{ contact.phone }}</small>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Drip Delay (seconds)</label>
                <input
                  type="number"
                  class="form-control"
                  v-model.number="campaignForm.dripDelay"
                  min="0"
                  placeholder="0"
                />
                <small class="text-muted">Delay between each message (0 = no delay)</small>
              </div>

              <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                  Cancel
                </button>
                <button type="submit" class="btn btn-primary" :disabled="saving">
                  {{ saving ? 'Creating...' : 'Create Campaign' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Details Modal -->
    <div class="modal fade" id="detailsModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Campaign Details</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div v-if="selectedCampaign">
              <h6>{{ selectedCampaign.name }}</h6>
              <p class="text-muted mb-3">{{ selectedCampaign.message }}</p>

              <div class="row mb-3">
                <div class="col-3">
                  <div class="stat-box">
                    <h3>{{ selectedCampaign.stats.total }}</h3>
                    <small class="text-muted">Total</small>
                  </div>
                </div>
                <div class="col-3">
                  <div class="stat-box">
                    <h3 class="text-success">{{ selectedCampaign.stats.sent }}</h3>
                    <small class="text-muted">Sent</small>
                  </div>
                </div>
                <div class="col-3">
                  <div class="stat-box">
                    <h3 class="text-warning">{{ selectedCampaign.stats.pending }}</h3>
                    <small class="text-muted">Pending</small>
                  </div>
                </div>
                <div class="col-3">
                  <div class="stat-box">
                    <h3 class="text-danger">{{ selectedCampaign.stats.failed }}</h3>
                    <small class="text-muted">Failed</small>
                  </div>
                </div>
              </div>

              <h6>Logs</h6>
              <div class="logs-list">
                <div
                  v-for="log in campaignLogs"
                  :key="log._id"
                  class="log-item"
                >
                  <div>
                    <strong>{{ log.name || log.phone }}</strong>
                    <small class="text-muted d-block">{{ log.phone }}</small>
                  </div>
                  <span
                    class="badge"
                    :class="{
                      'bg-warning': log.status === 'pending',
                      'bg-success': log.status === 'sent',
                      'bg-danger': log.status === 'failed',
                    }"
                  >
                    {{ log.status }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { Modal } from 'bootstrap';
import api from '../services/api';
import * as campaignApi from '../services/campaigns';
import * as contactsApi from '../services/contacts';
import { showSuccess, showError, showConfirm } from '../utils/sweetalert';

export default {
  name: 'Campaigns',
  setup() {
    const campaigns = ref([]);
    const devices = ref([]);
    const contacts = ref([]);
    const selectedContactIds = ref([]);
    const selectedCampaign = ref(null);
    const campaignLogs = ref([]);
    const saving = ref(false);

    const campaignForm = ref({
      name: '',
      deviceId: '',
      messageType: 'text',
      message: '',
      mediaUrl: '',
      dripDelay: 0,
    });

    let createModal = null;
    let detailsModal = null;
    let refreshInterval = null;

    // Load campaigns
    const loadCampaigns = async () => {
      try {
        const response = await campaignApi.getCampaigns();
        campaigns.value = response.data;
      } catch (error) {
        showError('Failed to load campaigns');
        console.error(error);
      }
    };

    // Load devices
    const loadDevices = async () => {
      try {
        const response = await api.get('/devices');
        devices.value = response.data.data;
      } catch (error) {
        console.error('Failed to load devices:', error);
      }
    };

    // Load contacts
    const loadContacts = async () => {
      try {
        const response = await contactsApi.getContacts();
        contacts.value = response.data;
      } catch (error) {
        console.error('Failed to load contacts:', error);
      }
    };

    // Show create modal
    const showCreateModal = () => {
      campaignForm.value = {
        name: '',
        deviceId: '',
        messageType: 'text',
        message: '',
        mediaUrl: '',
        dripDelay: 0,
      };
      selectedContactIds.value = [];
      createModal.show();
    };

    // Select all contacts
    const selectAllContacts = () => {
      selectedContactIds.value = contacts.value.map(c => c._id);
    };

    // Clear selection
    const clearContactSelection = () => {
      selectedContactIds.value = [];
    };

    // Save campaign
    const saveCampaign = async () => {
      if (selectedContactIds.value.length === 0) {
        showError('Please select at least one contact');
        return;
      }

      saving.value = true;
      try {
        const selectedContacts = contacts.value
          .filter(c => selectedContactIds.value.includes(c._id))
          .map(c => ({
            contactId: c._id,
            phone: c.phone,
            name: c.name,
          }));

        await campaignApi.createCampaign({
          ...campaignForm.value,
          contacts: selectedContacts,
        });

        showSuccess('Campaign created successfully');
        createModal.hide();
        loadCampaigns();
      } catch (error) {
        showError(error.response?.data?.message || 'Failed to create campaign');
      } finally {
        saving.value = false;
      }
    };

    // Start campaign
    const startCampaign = async (campaign) => {
      const confirmed = await showConfirm(
        'Mulai Campaign?',
        `Kirim pesan ke ${campaign.stats.total} kontak sekarang?`,
        'Ya, Kirim',
        'Batal'
      );

      if (confirmed) {
        try {
          await campaignApi.startCampaign(campaign._id);
          showSuccess('Campaign dimulai! Sedang mengirim pesan...');
          loadCampaigns();
        } catch (error) {
          showError(error.response?.data?.message || 'Gagal memulai campaign');
        }
      }
    };

    // Pause campaign
    const pauseCampaign = async (campaign) => {
      try {
        await campaignApi.pauseCampaign(campaign._id);
        showSuccess('Campaign paused');
        loadCampaigns();
      } catch (error) {
        showError('Failed to pause campaign');
      }
    };

    // Resume campaign
    const resumeCampaign = async (campaign) => {
      try {
        await campaignApi.resumeCampaign(campaign._id);
        showSuccess('Campaign resumed');
        loadCampaigns();
      } catch (error) {
        showError('Failed to resume campaign');
      }
    };

    // Cancel campaign
    const cancelCampaign = async (campaign) => {
      const confirmed = await showConfirm(
        'Cancel Campaign?',
        'Stop sending messages?'
      );

      if (confirmed) {
        try {
          await campaignApi.cancelCampaign(campaign._id);
          showSuccess('Campaign cancelled');
          loadCampaigns();
        } catch (error) {
          showError('Failed to cancel campaign');
        }
      }
    };

    // Delete campaign
    const deleteCampaign = async (campaign) => {
      const confirmed = await showConfirm(
        'Delete Campaign?',
        `Delete "${campaign.name}"?`
      );

      if (confirmed) {
        try {
          await campaignApi.deleteCampaign(campaign._id);
          showSuccess('Campaign deleted');
          loadCampaigns();
        } catch (error) {
          showError('Failed to delete campaign');
        }
      }
    };

    // View campaign details
    const viewCampaignDetails = async (campaign) => {
      selectedCampaign.value = campaign;
      try {
        const response = await campaignApi.getCampaignLogs(campaign._id);
        campaignLogs.value = response.data;
        detailsModal.show();
      } catch (error) {
        showError('Failed to load campaign logs');
      }
    };

    onMounted(() => {
      loadCampaigns();
      loadDevices();
      loadContacts();

      createModal = new Modal(document.getElementById('createCampaignModal'));
      detailsModal = new Modal(document.getElementById('detailsModal'));

      // Auto refresh every 5 seconds
      refreshInterval = setInterval(() => {
        loadCampaigns();
      }, 5000);
    });

    // Cleanup
    const cleanup = () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };

    return {
      campaigns,
      devices,
      contacts,
      selectedContactIds,
      selectedCampaign,
      campaignLogs,
      saving,
      campaignForm,
      showCreateModal,
      selectAllContacts,
      clearContactSelection,
      saveCampaign,
      startCampaign,
      pauseCampaign,
      resumeCampaign,
      cancelCampaign,
      deleteCampaign,
      viewCampaignDetails,
      cleanup,
    };
  },
};
</script>

<style scoped>
.campaigns-page {
  padding: 2rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.page-header h2 {
  margin: 0;
  color: var(--primary-color);
  font-weight: 600;
}

.campaigns-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1rem;
}

.campaign-card {
  border: none;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.campaign-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.campaign-name {
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.campaign-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}

.stat-item {
  text-align: center;
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 6px;
}

.stat-item small {
  display: block;
  font-size: 0.75rem;
}

.stat-item strong {
  font-size: 1.25rem;
}

.contact-selection {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 1rem;
}

.contacts-list {
  max-height: 300px;
  overflow-y: auto;
  margin-top: 0.5rem;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  margin-bottom: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.contact-item:hover {
  background: #f8f9fa;
  border-color: var(--primary-color);
}

.contact-info-item {
  flex-grow: 1;
}

.contact-info-item small {
  display: block;
}

.logs-list {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 0.5rem;
}

.log-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  border-bottom: 1px solid #f0f0f0;
}

.log-item:last-child {
  border-bottom: none;
}

.stat-box {
  text-align: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.stat-box h3 {
  margin: 0;
}

.empty-state {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

@media (max-width: 768px) {
  .campaigns-page {
    padding: 1rem;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .campaigns-grid {
    grid-template-columns: 1fr;
  }

  .campaign-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
