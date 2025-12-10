<template>
  <div class="contact-groups-page">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h2><i class="bi bi-people-fill me-2"></i>Contact Groups</h2>
        <p class="text-muted">Organize your contacts into groups</p>
      </div>
      <button class="btn btn-primary" @click="showAddModal">
        <i class="bi bi-plus-lg me-1"></i> Add Group
      </button>
    </div>

    <!-- Groups Grid -->
    <div class="groups-grid" v-if="groups.length > 0">
      <div
        v-for="group in groups"
        :key="group._id"
        class="group-card card"
      >
        <div class="card-body">
          <div class="d-flex align-items-center gap-3">
            <div
              class="group-icon"
              :style="{ backgroundColor: group.color }"
            >
              <i :class="`bi ${group.icon}`"></i>
            </div>
            
            <div class="flex-grow-1" @click="viewGroupContacts(group)" style="cursor: pointer;">
              <h6 class="group-name mb-1">{{ group.name }}</h6>
              <small class="text-muted">
                <i class="bi bi-person me-1"></i>{{ group.contactCount || 0 }} contacts
              </small>
            </div>

            <div class="d-flex gap-1">
              <button 
                class="btn btn-sm btn-outline-primary"
                @click="editGroup(group)"
                title="Edit"
              >
                <i class="bi bi-pencil"></i>
              </button>
              <button 
                class="btn btn-sm btn-outline-danger"
                @click="deleteGroup(group)"
                title="Delete"
              >
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state card">
      <div class="card-body text-center py-5">
        <i class="bi bi-people display-1 text-muted mb-3"></i>
        <h4>No groups yet</h4>
        <p class="text-muted">Create groups to organize your contacts</p>
        <button class="btn btn-primary mt-3" @click="showAddModal">
          <i class="bi bi-plus-lg me-1"></i> Add Group
        </button>
      </div>
    </div>

    <!-- Add/Edit Group Modal -->
    <div class="modal fade" id="groupModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ editingGroup ? 'Edit Group' : 'Add Group' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveGroup">
              <div class="mb-3">
                <label class="form-label">Group Name *</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="groupForm.name"
                  required
                  placeholder="e.g., VIP Customers"
                />
              </div>

              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea
                  class="form-control"
                  v-model="groupForm.description"
                  rows="2"
                  placeholder="Optional description"
                ></textarea>
              </div>

              <div class="mb-3">
                <label class="form-label">Color</label>
                <div class="color-picker">
                  <div
                    v-for="color in colorOptions"
                    :key="color"
                    class="color-option"
                    :class="{ active: groupForm.color === color }"
                    :style="{ backgroundColor: color }"
                    @click="groupForm.color = color"
                  ></div>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Icon</label>
                <div class="icon-picker">
                  <div
                    v-for="icon in iconOptions"
                    :key="icon"
                    class="icon-option"
                    :class="{ active: groupForm.icon === icon }"
                    @click="groupForm.icon = icon"
                  >
                    <i :class="`bi ${icon}`"></i>
                  </div>
                </div>
              </div>

              <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                  Cancel
                </button>
                <button type="submit" class="btn btn-primary" :disabled="saving">
                  {{ saving ? 'Saving...' : 'Save' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- View Group Contacts Modal -->
    <div class="modal fade" id="groupContactsModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i :class="`bi ${viewingGroup?.icon} me-2`"></i>
              {{ viewingGroup?.name }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div v-if="groupContacts.length > 0">
              <div class="list-group">
                <div
                  v-for="contact in groupContacts"
                  :key="contact._id"
                  class="list-group-item"
                >
                  <div class="d-flex align-items-center">
                    <i class="bi bi-person-circle fs-2 text-primary me-3"></i>
                    <div>
                      <h6 class="mb-0">{{ contact.name }}</h6>
                      <small class="text-muted">{{ contact.phone }}</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-4">
              <i class="bi bi-inbox display-4 text-muted"></i>
              <p class="text-muted mt-2">No contacts in this group</p>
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
import * as contactGroupsApi from '../services/contactGroups';
import { showSuccess, showError, showConfirm } from '../utils/sweetalert';

export default {
  name: 'ContactGroups',
  setup() {
    const groups = ref([]);
    const groupContacts = ref([]);
    const editingGroup = ref(null);
    const viewingGroup = ref(null);
    const saving = ref(false);

    const groupForm = ref({
      name: '',
      description: '',
      color: '#3498db',
      icon: 'bi-people',
    });

    const colorOptions = [
      '#3498db', // Blue
      '#2ecc71', // Green
      '#e74c3c', // Red
      '#f39c12', // Orange
      '#9b59b6', // Purple
      '#1abc9c', // Turquoise
      '#34495e', // Dark Gray
      '#e67e22', // Carrot
      '#16a085', // Green Sea
      '#c0392b', // Pomegranate
      '#8e44ad', // Wisteria
      '#2c3e50', // Midnight Blue
    ];

    const iconOptions = [
      'bi-people',
      'bi-star',
      'bi-heart',
      'bi-briefcase',
      'bi-person-badge',
      'bi-trophy',
      'bi-gem',
      'bi-shield',
      'bi-award',
      'bi-bookmark',
      'bi-flag',
      'bi-lightning',
    ];

    let groupModal = null;
    let groupContactsModal = null;

    // Load groups
    const loadGroups = async () => {
      try {
        const response = await contactGroupsApi.getContactGroups();
        groups.value = response.data;
      } catch (error) {
        showError('Failed to load groups');
        console.error(error);
      }
    };

    // Show add modal
    const showAddModal = () => {
      editingGroup.value = null;
      groupForm.value = {
        name: '',
        description: '',
        color: '#3498db',
        icon: 'bi-people',
      };
      groupModal.show();
    };

    // Edit group
    const editGroup = (group) => {
      editingGroup.value = group;
      groupForm.value = {
        name: group.name,
        description: group.description || '',
        color: group.color || '#3498db',
        icon: group.icon || 'bi-people',
      };
      groupModal.show();
    };

    // Save group
    const saveGroup = async () => {
      saving.value = true;
      try {
        if (editingGroup.value) {
          await contactGroupsApi.updateContactGroup(editingGroup.value._id, groupForm.value);
          showSuccess('Group updated successfully');
        } else {
          await contactGroupsApi.createContactGroup(groupForm.value);
          showSuccess('Group created successfully');
        }
        
        groupModal.hide();
        loadGroups();
      } catch (error) {
        showError(error.response?.data?.message || 'Failed to save group');
      } finally {
        saving.value = false;
      }
    };

    // Delete group
    const deleteGroup = async (group) => {
      const confirmed = await showConfirm(
        'Delete Group?',
        `Delete "${group.name}"? Contacts will not be deleted.`
      );
      
      if (confirmed) {
        try {
          await contactGroupsApi.deleteContactGroup(group._id);
          showSuccess('Group deleted successfully');
          loadGroups();
        } catch (error) {
          showError('Failed to delete group');
        }
      }
    };

    // View group contacts
    const viewGroupContacts = async (group) => {
      viewingGroup.value = group;
      try {
        const response = await contactGroupsApi.getGroupContacts(group._id);
        groupContacts.value = response.data;
        groupContactsModal.show();
      } catch (error) {
        showError('Failed to load group contacts');
      }
    };

    onMounted(() => {
      loadGroups();
      groupModal = new Modal(document.getElementById('groupModal'));
      groupContactsModal = new Modal(document.getElementById('groupContactsModal'));
    });

    return {
      groups,
      groupContacts,
      editingGroup,
      viewingGroup,
      saving,
      groupForm,
      colorOptions,
      iconOptions,
      showAddModal,
      editGroup,
      saveGroup,
      deleteGroup,
      viewGroupContacts,
    };
  },
};
</script>

<style scoped>
.contact-groups-page {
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

.groups-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 0.75rem;
}

.group-card {
  border: none;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.group-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.group-card .card-body {
  padding: 1rem;
}

.group-icon {
  width: 45px;
  height: 45px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  color: white;
  flex-shrink: 0;
}

.group-name {
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.color-picker {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.5rem;
}

.color-option {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  cursor: pointer;
  border: 3px solid transparent;
  transition: all 0.2s ease;
}

.color-option:hover {
  transform: scale(1.1);
}

.color-option.active {
  border-color: #2c3e50;
  transform: scale(1.15);
}

.icon-picker {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.5rem;
}

.icon-option {
  width: 50px;
  height: 50px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.5rem;
  transition: all 0.2s ease;
  color: #7f8c8d;
}

.icon-option:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.icon-option.active {
  border-color: var(--primary-color);
  background-color: var(--primary-color);
  color: white;
}

.empty-state {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

@media (max-width: 1400px) {
  .groups-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
}

@media (max-width: 992px) {
  .groups-grid {
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  }
}

@media (max-width: 768px) {
  .contact-groups-page {
    padding: 1rem;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .groups-grid {
    grid-template-columns: 1fr;
  }

  .color-picker {
    grid-template-columns: repeat(4, 1fr);
  }

  .icon-picker {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
