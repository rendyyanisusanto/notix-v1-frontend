import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@clerk/vue'
import { watch } from 'vue'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/sign-in',
    name: 'SignIn',
    component: () => import('../views/SignIn.vue')
  },
  {
    path: '/sign-up',
    name: 'SignUp',
    component: () => import('../views/SignUp.vue')
  },
  {
    path: '/dashboard',
    component: () => import('../layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/dashboard/devices'
      },
      {
        path: 'devices',
        name: 'Devices',
        component: () => import('../views/Devices.vue')
      },
      {
        path: 'messages',
        name: 'Messages',
        component: () => import('../views/Messages.vue')
      },
      {
        path: 'webhooks',
        name: 'Webhooks',
        component: () => import('../views/Webhooks.vue')
      },
      {
        path: 'api-keys',
        name: 'ApiKeys',
        component: () => import('../views/ApiKeys.vue')
      },
      {
        path: 'contacts',
        name: 'Contacts',
        component: () => import('../views/Contacts.vue')
      },
      {
        path: 'contact-groups',
        name: 'ContactGroups',
        component: () => import('../views/ContactGroups.vue')
      },
      {
        path: 'campaigns',
        name: 'Campaigns',
        component: () => import('../views/Campaigns.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const { isSignedIn, isLoaded } = useAuth()

  // Wait for Clerk to load
  if (!isLoaded.value) {
    const unwatch = watch(isLoaded, (loaded) => {
      if (loaded) {
        unwatch()
        // Recheck navigation after loaded
        if (to.meta.requiresAuth && !isSignedIn.value) {
          next('/sign-in')
        } else if ((to.path === '/sign-in' || to.path === '/sign-up') && isSignedIn.value) {
          next('/dashboard')
        } else {
          next()
        }
      }
    })
    return // Don't call next() yet
  }

  // Clerk is loaded, check auth
  if (to.meta.requiresAuth && !isSignedIn.value) {
    next('/sign-in')
  } else if ((to.path === '/sign-in' || to.path === '/sign-up') && isSignedIn.value) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router
