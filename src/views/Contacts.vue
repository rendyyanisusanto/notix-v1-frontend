<template>
  <div class="contacts-page">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h2><i class="bi bi-person-lines-fill me-2"></i>Contacts</h2>
        <p class="text-muted">Manage your address book</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" @click="showImportModal">
          <i class="bi bi-file-earmark-arrow-up me-1"></i> Import CSV
        </button>
        <button class="btn btn-outline-primary" @click="exportContacts">
          <i class="bi bi-file-earmark-arrow-down me-1"></i> Export CSV
        </button>
        <button class="btn btn-primary" @click="showAddModal">
          <i class="bi bi-plus-lg me-1"></i> Add Contact
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar card">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-6">
            <div class="input-group">
              <input
                type="text"
                class="form-control"
                placeholder="Search contacts..."
                v-model="searchQuery"
                @input="debounceSearch"
              />
              <button
                v-if="searchQuery"
                class="btn btn-outline-secondary"
                type="button"
                @click="clearSearch"
              >
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
          </div>
          <div class="col-md-4">
            <select class="form-select" v-model="selectedGroup" @change="loadContacts">
              <option value="">All Groups</option>
              <option v-for="group in groups" :key="group._id" :value="group._id">
                {{ group.name }} ({{ group.contactCount }})
              </option>
            </select>
          </div>
          <div class="col-md-2" v-if="selectedContacts.length > 0">
            <button class="btn btn-danger w-100" @click="bulkDelete">
              <i class="bi bi-trash me-1"></i> Delete ({{ selectedContacts.length }})
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Contacts Grid -->
    <div class="contacts-grid" v-if="contacts.length > 0">
      <div
        v-for="contact in contacts"
        :key="contact._id"
        class="contact-card card"
        :class="{ 'selected': selectedContacts.includes(contact._id) }"
      >
        <div class="card-body">
          <div class="d-flex align-items-center gap-3">
            <div class="form-check">
              <input
                class="form-check-input"
                type="checkbox"
                :value="contact._id"
                v-model="selectedContacts"
              />
            </div>

            <div class="contact-info">
              <div class="contact-avatar">
                <i class="bi bi-person-circle"></i>
              </div>
              <div class="flex-grow-1">
                <h6 class="contact-name">{{ contact.name }}</h6>
                <p class="contact-phone">
                  <i class="bi bi-telephone me-1"></i>{{ contact.phone }}
                </p>
                <div v-if="contact.email" class="contact-detail">
                  <i class="bi bi-envelope me-1"></i>{{ contact.email }}
                </div>
                <div v-if="contact.groups && contact.groups.length > 0" class="contact-groups">
                  <span
                    v-for="group in contact.groups"
                    :key="group._id"
                    class="badge"
                    :style="{ backgroundColor: group.color }"
                  >
                    <i :class="`bi ${group.icon} me-1`"></i>{{ group.name }}
                  </span>
                </div>
              </div>
            </div>

            <div class="d-flex gap-1">
              <button 
                class="btn btn-sm btn-outline-primary"
                @click="editContact(contact)"
                title="Edit"
              >
                <i class="bi bi-pencil"></i>
              </button>
              <button 
                class="btn btn-sm btn-outline-danger"
                @click="deleteContact(contact)"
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
        <i class="bi bi-person-x display-1 text-muted mb-3"></i>
        <h4>No contacts found</h4>
        <p class="text-muted">Start by adding your first contact or importing from CSV</p>
        <button class="btn btn-primary mt-3" @click="showAddModal">
          <i class="bi bi-plus-lg me-1"></i> Add Contact
        </button>
      </div>
    </div>

    <!-- Add/Edit Contact Modal -->
    <div class="modal fade" id="contactModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ editingContact ? 'Edit Contact' : 'Add Contact' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveContact">
              <div class="mb-3">
                <label class="form-label">Name *</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="contactForm.name"
                  required
                />
              </div>

              <div class="mb-3">
                <label class="form-label">Phone Number *</label>
                <input
                  type="tel"
                  class="form-control"
                  v-model="contactForm.phone"
                  required
                  placeholder="628123456789"
                />
              </div>

              <div class="mb-3">
                <label class="form-label">Label</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="contactForm.label"
                  placeholder="e.g., Work, Personal"
                />
              </div>

              <div class="mb-3">
                <label class="form-label">Email</label>
                <input
                  type="email"
                  class="form-control"
                  v-model="contactForm.email"
                />
              </div>

              <div class="mb-3">
                <label class="form-label">Groups</label>
                <div class="groups-selection">
                  <label
                    v-for="group in groups"
                    :key="group._id"
                    class="group-chip"
                    :class="{ selected: contactForm.groups.includes(group._id) }"
                  >
                    <input
                      type="checkbox"
                      :value="group._id"
                      v-model="contactForm.groups"
                      style="display: none;"
                    />
                    <span class="chip-icon" :style="{ backgroundColor: group.color }">
                      <i :class="`bi ${group.icon}`"></i>
                    </span>
                    <span class="chip-text">{{ group.name }}</span>
                    <i v-if="contactForm.groups.includes(group._id)" class="bi bi-check-circle-fill check-icon"></i>
                  </label>
                </div>
                <small class="text-muted" v-if="groups.length === 0">No groups available. Create groups first.</small>
              </div>

              <div class="mb-3">
                <label class="form-label">Notes</label>
                <textarea
                  class="form-control"
                  v-model="contactForm.notes"
                  rows="3"
                ></textarea>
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

    <!-- Import CSV Modal -->
    <div class="modal fade" id="importModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Import Contacts from CSV</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              CSV file should have columns: <strong>name, phone, label, email, notes</strong>
            </div>

            <div class="mb-3">
              <label class="form-label">Select Group (Optional)</label>
              <select class="form-select" v-model="importGroupId">
                <option value="">No Group</option>
                <option v-for="group in groups" :key="group._id" :value="group._id">
                  {{ group.name }}
                </option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label">CSV File</label>
              <input
                type="file"
                class="form-control"
                accept=".csv"
                ref="csvFileInput"
                @change="handleFileSelect"
              />
            </div>

            <div v-if="selectedFile" class="alert alert-success">
              <i class="bi bi-file-earmark-check me-2"></i>
              {{ selectedFile.name }} ({{ (selectedFile.size / 1024).toFixed(2) }} KB)
            </div>

            <div class="d-flex justify-content-end gap-2">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                Cancel
              </button>
              <button
                type="button"
                class="btn btn-primary"
                @click="importCSV"
                :disabled="!selectedFile || importing"
              >
                {{ importing ? 'Importing...' : 'Import' }}
              </button>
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
import * as contactsApi from '../services/contacts';
import * as contactGroupsApi from '../services/contactGroups';
import { showSuccess, showError, showConfirm } from '../utils/sweetalert';

export default {
  name: 'Contacts',
  setup() {
    const contacts = ref([]);
    const groups = ref([]);
    const selectedContacts = ref([]);
    const searchQuery = ref('');
    const selectedGroup = ref('');
    const editingContact = ref(null);
    const saving = ref(false);
    const importing = ref(false);
    const selectedFile = ref(null);
    const importGroupId = ref('');
    const csvFileInput = ref(null);

    const contactForm = ref({
      name: '',
      phone: '',
      label: '',
      email: '',
      notes: '',
      groups: [],
    });

    let contactModal = null;
    let importModal = null;
    let searchTimeout = null;

    // Load contacts
    const loadContacts = async () => {
      try {
        const params = {};
        if (searchQuery.value) {
          params.search = searchQuery.value.trim();
          console.log('Searching for:', params.search); // Debug log
        }
        if (selectedGroup.value) params.groupId = selectedGroup.value;

        const response = await contactsApi.getContacts(params);
        contacts.value = response;
        console.log('Found contacts:', response.length); // Debug log
      } catch (error) {
        showError('Failed to load contacts');
        console.error(error);
      }
    };

    // Load groups
    const loadGroups = async () => {
      try {
        const response = await contactGroupsApi.getContactGroups();
        groups.value = response;
      } catch (error) {
        console.error('Failed to load groups:', error);
      }
    };

    // Debounce search
    const debounceSearch = () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(async () => {
        await loadContacts();
      }, 300); // Reduced debounce time for better UX
    };

    // Clear search
    const clearSearch = async () => {
      searchQuery.value = '';
      await loadContacts();
    };

    // Show add modal
    const showAddModal = () => {
      editingContact.value = null;
      contactForm.value = {
        name: '',
        phone: '',
        label: '',
        email: '',
        notes: '',
        groups: [],
      };
      contactModal.show();
    };

    // Edit contact
    const editContact = (contact) => {
      editingContact.value = contact;
      contactForm.value = {
        name: contact.name,
        phone: contact.phone,
        label: contact.label || '',
        email: contact.email || '',
        notes: contact.notes || '',
        groups: contact.groups?.map(g => g._id) || [],
      };
      contactModal.show();
    };

    // Save contact
    const saveContact = async () => {
      saving.value = true;
      try {
        if (editingContact.value) {
          await contactsApi.updateContact(editingContact.value._id, contactForm.value);
          showSuccess('Contact updated successfully');
        } else {
          await contactsApi.createContact(contactForm.value);
          showSuccess('Contact created successfully');
        }
        
        contactModal.hide();
        loadContacts();
        selectedContacts.value = [];
      } catch (error) {
        showError(error.response?.data?.message || 'Failed to save contact');
      } finally {
        saving.value = false;
      }
    };

    // Delete contact
    const deleteContact = async (contact) => {
      const confirmed = await showConfirm(
        'Are you sure?',
        `Delete contact "${contact.name}"?`
      );
      
      if (confirmed) {
        try {
          await contactsApi.deleteContact(contact._id);
          showSuccess('Contact deleted successfully');
          loadContacts();
        } catch (error) {
          showError('Failed to delete contact');
        }
      }
    };

    // Bulk delete
    const bulkDelete = async () => {
      const confirmed = await showConfirm(
        'Delete Multiple Contacts?',
        `Delete ${selectedContacts.value.length} contact(s)?`
      );
      
      if (confirmed) {
        try {
          await contactsApi.bulkDeleteContacts(selectedContacts.value);
          showSuccess(`${selectedContacts.value.length} contact(s) deleted`);
          selectedContacts.value = [];
          loadContacts();
        } catch (error) {
          showError('Failed to delete contacts');
        }
      }
    };

    // Show import modal
    const showImportModal = () => {
      selectedFile.value = null;
      importGroupId.value = '';
      if (csvFileInput.value) {
        csvFileInput.value.value = '';
      }
      importModal.show();
    };

    // Handle file select
    const handleFileSelect = (event) => {
      selectedFile.value = event.target.files[0];
    };

    // Import CSV
    const importCSV = async () => {
      if (!selectedFile.value) return;
      
      importing.value = true;
      try {
        const result = await contactsApi.importContactsCSV(
          selectedFile.value,
          importGroupId.value || null
        );
        
        showSuccess(result.message);
        importModal.hide();
        loadContacts();
      } catch (error) {
        showError(error.response?.data?.message || 'Failed to import contacts');
      } finally {
        importing.value = false;
      }
    };

    // Export contacts
    const exportContacts = async () => {
      try {
        const params = {};
        if (selectedGroup.value) params.groupId = selectedGroup.value;
        if (searchQuery.value) params.search = searchQuery.value;
        
        await contactsApi.exportContactsCSV(params);
        showSuccess('Contacts exported successfully');
      } catch (error) {
        showError('Failed to export contacts');
      }
    };

    onMounted(() => {
      loadContacts();
      loadGroups();
      
      contactModal = new Modal(document.getElementById('contactModal'));
      importModal = new Modal(document.getElementById('importModal'));
    });

    return {
      contacts,
      groups,
      selectedContacts,
      searchQuery,
      selectedGroup,
      editingContact,
      saving,
      importing,
      selectedFile,
      importGroupId,
      csvFileInput,
      contactForm,
      loadContacts,
      debounceSearch,
      clearSearch,
      showAddModal,
      editContact,
      saveContact,
      deleteContact,
      bulkDelete,
      showImportModal,
      handleFileSelect,
      importCSV,
      exportContacts,
    };
  },
};
</script>

<style scoped>
.contacts-page {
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

.filters-bar {
  margin-bottom: 2rem;
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.contacts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 0.75rem;
}

.contact-card {
  border: none;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.contact-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.contact-card.selected {
  border-left: 3px solid var(--primary-color);
}

.contact-card .card-body {
  padding: 1rem;
}

.contact-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-grow: 1;
}

.contact-avatar {
  font-size: 2.5rem;
  color: var(--primary-color);
  flex-shrink: 0;
}

.contact-name {
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.contact-phone {
  color: #7f8c8d;
  font-size: 0.9rem;
  margin: 0;
}

.contact-detail {
  color: #95a5a6;
  font-size: 0.85rem;
}

.contact-groups {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.5rem;
}

.empty-state {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.groups-selection {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.group-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: white;
}

.group-chip:hover {
  border-color: var(--primary-color);
  box-shadow: 0 2px 4px rgba(52, 152, 219, 0.2);
}

.group-chip.selected {
  border-color: var(--primary-color);
  background: #e3f2fd;
}

.chip-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.75rem;
}

.chip-text {
  font-size: 0.9rem;
  font-weight: 500;
  color: #2c3e50;
}

.check-icon {
  color: var(--primary-color);
  font-size: 1rem;
}

@media (max-width: 1400px) {
  .contacts-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  }
}

@media (max-width: 992px) {
  .contacts-grid {
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  }
}

@media (max-width: 768px) {
  .contacts-page {
    padding: 1rem;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .contacts-grid {
    grid-template-columns: 1fr;
  }
}
</style>
