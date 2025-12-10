<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light py-4">
    <div style="width: 100%; max-width: 420px;">
      <div class="text-center mb-4">
        <h1 class="h2 fw-bold">
          <i class="bi bi-whatsapp text-success"></i>
          Notix
        </h1>
        <p class="text-muted">WhatsApp Gateway Platform</p>
      </div>

      <SignIn
        :routing="'path'"
        :path="'/sign-in'"
        :sign-up-url="'/sign-up'"
        :after-sign-in-url="'/dashboard'"
        :appearance="{
          elements: {
            rootBox: 'mx-auto',
            card: 'shadow-sm'
          }
        }"
      />
    </div>
  </div>
</template>

<script setup>
import { SignIn } from '@clerk/vue'
</script>
