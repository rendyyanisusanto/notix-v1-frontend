import Swal from 'sweetalert2'

export const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer)
    toast.addEventListener('mouseleave', Swal.resumeTimer)
  }
})

export const showSuccess = (message, title = 'Success!') => {
  return Toast.fire({
    icon: 'success',
    title: title,
    text: message
  })
}

export const showError = (message, title = 'Error!') => {
  return Toast.fire({
    icon: 'error',
    title: title,
    text: message
  })
}

export const showWarning = (message, title = 'Warning!') => {
  return Toast.fire({
    icon: 'warning',
    title: title,
    text: message
  })
}

export const showInfo = (message, title = 'Info') => {
  return Toast.fire({
    icon: 'info',
    title: title,
    text: message
  })
}

export const showConfirm = (title, text, confirmButtonText = 'Yes, delete it!') => {
  return Swal.fire({
    title: title,
    text: text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e74c3c',
    cancelButtonColor: '#95a5a6',
    confirmButtonText: confirmButtonText,
    cancelButtonText: 'Cancel',
    reverseButtons: true
  })
}

export const showLoading = (title = 'Please wait...', text = 'Processing your request') => {
  return Swal.fire({
    title: title,
    text: text,
    allowOutsideClick: false,
    allowEscapeKey: false,
    didOpen: () => {
      Swal.showLoading()
    }
  })
}

export const showSuccessModal = (title, html, confirmButtonText = 'OK') => {
  return Swal.fire({
    icon: 'success',
    title: title,
    html: html,
    confirmButtonColor: '#3498db',
    confirmButtonText: confirmButtonText
  })
}

export default Swal
