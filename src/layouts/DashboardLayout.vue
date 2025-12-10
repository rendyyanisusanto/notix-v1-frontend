<template>
  <div class="dashboard-wrapper">
    <!-- Mobile Overlay -->
    <div 
      class="sidebar-overlay" 
      :class="{ show: sidebarOpen }"
      @click="sidebarOpen = false"
    ></div>

    <!-- Sidebar -->
    <nav class="sidebar d-flex flex-column" :class="{ open: sidebarOpen }">
      <!-- Logo -->
      <div class="sidebar-header">
        <div class="logo-container">
          <i class="bi bi-whatsapp"></i>
          <div>
            <h4 class="mb-0">Notix</h4>
            <small>WhatsApp Gateway</small>
          </div>
        </div>
        <button class="btn-close-sidebar d-lg-none" @click="sidebarOpen = false">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- Navigation -->
      <div class="flex-grow-1 sidebar-nav">
        <ul class="nav nav-pills flex-column">
          <li class="nav-item">
            <router-link
              to="/dashboard/devices"
              class="nav-link"
              active-class="active"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-phone"></i>
              <span>Devices</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/dashboard/messages"
              class="nav-link"
              active-class="active"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-chat-dots"></i>
              <span>Messages</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/dashboard/webhooks"
              class="nav-link"
              active-class="active"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-link-45deg"></i>
              <span>Webhooks</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/dashboard/api-keys"
              class="nav-link"
              active-class="active"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-key"></i>
              <span>API Keys</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/dashboard/contacts"
              class="nav-link"
              active-class="active"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-person-lines-fill"></i>
              <span>Contacts</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/dashboard/contact-groups"
              class="nav-link"
              active-class="active"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-people-fill"></i>
              <span>Contact Groups</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/dashboard/campaigns"
              class="nav-link"
              active-class="active"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-megaphone-fill"></i>
              <span>Campaigns</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- User Card -->
      <div class="sidebar-footer">
        <div class="user-card" v-if="user">
          <img
            :src="user.imageUrl"
            class="user-avatar"
            alt="User"
          />
          <div class="user-info">
            <div class="user-name">{{ user.fullName }}</div>
            <div class="user-email">
              {{ user.primaryEmailAddress?.emailAddress }}
            </div>
          </div>
        </div>
        <button
          @click="handleSignOut"
          class="btn btn-logout w-100"
        >
          <i class="bi bi-box-arrow-right me-2"></i>
          Logout
        </button>
      </div>
    </nav>

    <!-- Main content -->
    <main class="main-content">
      <!-- Mobile Header -->
      <div class="mobile-header d-lg-none">
        <button class="btn-menu" @click="sidebarOpen = true">
          <i class="bi bi-list"></i>
        </button>
        <div class="mobile-logo">
          <i class="bi bi-whatsapp text-success"></i>
          <span>Notix</span>
        </div>
        <div class="mobile-user" v-if="user">
          <img :src="user.imageUrl" class="mobile-avatar" alt="User" />
        </div>
      </div>

      <div class="content-wrapper">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { useUser, useClerk } from '@clerk/vue'
import { useRouter } from 'vue-router'
import { watch, onMounted, ref } from 'vue'
import { setUserId } from '../services/api'

const { user } = useUser()
const { signOut } = useClerk()
const router = useRouter()

// Mobile sidebar state
const sidebarOpen = ref(false)

const closeSidebarOnMobile = () => {
  if (window.innerWidth < 992) {
    sidebarOpen.value = false
  }
}

// Set user ID for API calls
onMounted(() => {
  if (user.value) {
    setUserId(user.value.id)
  }
})

watch(user, (newUser) => {
  if (newUser) {
    setUserId(newUser.id)
  }
})

const handleSignOut = async () => {
  await signOut()
  setUserId(null)
  router.push('/sign-in')
}
</script>

<style scoped>
.dashboard-wrapper {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar-overlay {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 998;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.sidebar-overlay.show {
  display: block;
  opacity: 1;
}

.sidebar {
  width: 280px;
  background: #ffffff;
  color: var(--text-primary);
  box-shadow: 2px 0 20px rgba(0, 0, 0, 0.08);
  border-right: 1px solid #e8ecef;
  transition: transform 0.3s ease;
  z-index: 999;
}

.sidebar-header {
  padding: 2rem 1.5rem;
  border-bottom: 1px solid #e8ecef;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-close-sidebar {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  transition: all 0.3s ease;
}

.btn-close-sidebar:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: rotate(90deg);
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo-container i {
  font-size: 2.5rem;
  color: #25D366;
  background: white;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.logo-container h4 {
  color: white;
  font-weight: 700;
  margin: 0;
  font-size: 1.5rem;
}

.logo-container small {
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.8rem;
  font-weight: 500;
}

.sidebar-nav {
  padding: 1.5rem 1rem;
}

.nav-link {
  color: var(--text-secondary);
  transition: all 0.3s ease;
  border-radius: 12px;
  margin-bottom: 0.5rem;
  padding: 1rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  font-weight: 600;
  position: relative;
  overflow: hidden;
}

.nav-link i {
  font-size: 1.25rem;
  width: 24px;
  text-align: center;
  transition: transform 0.3s ease;
}

.nav-link:hover {
  color: var(--primary-color);
  background-color: rgba(52, 152, 219, 0.08);
  transform: translateX(5px);
}

.nav-link:hover i {
  transform: scale(1.1);
}

.nav-link.active {
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
}

.nav-link.active i {
  color: white;
}

.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid #e8ecef;
  background: #f8f9fa;
}

.user-card {
  background: white;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #e8ecef;
}

.user-avatar {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  border: 3px solid var(--primary-color);
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-weight: 700;
  color: var(--text-primary);
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-email {
  color: var(--text-secondary);
  font-size: 0.75rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.btn-logout {
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 0.75rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-logout:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(231, 76, 60, 0.4);
}

.main-content {
  flex-grow: 1;
  overflow: auto;
  background-color: var(--bg-main);
  display: flex;
  flex-direction: column;
  width: 100%;
}

.mobile-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 997;
}

.btn-menu {
  background: var(--primary-color);
  border: none;
  color: white;
  width: 45px;
  height: 45px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  transition: all 0.3s ease;
}

.btn-menu:hover {
  background: var(--primary-dark);
  transform: scale(1.05);
}

.mobile-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
  font-size: 1.25rem;
  color: var(--text-primary);
}

.mobile-logo i {
  font-size: 1.75rem;
}

.mobile-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid var(--primary-color);
}

.content-wrapper {
  flex: 1;
  overflow: auto;
  padding: 1rem;
}

/* Mobile Responsive */
@media (max-width: 991.98px) {
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    transform: translateX(-100%);
  }

  .sidebar.open {
    transform: translateX(0);
  }

  .content-wrapper {
    padding: 1rem;
  }
}

@media (min-width: 992px) {
  .mobile-header {
    display: none;
  }

  .content-wrapper {
    padding: 2rem;
  }
}

/* Tablet */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 1rem;
  }

  .btn-add {
    width: 100%;
  }
}
</style>
