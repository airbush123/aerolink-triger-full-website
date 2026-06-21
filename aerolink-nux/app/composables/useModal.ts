import { ref } from 'vue'

const isFormOpen = ref(false)

export const useModal = () => {
  const openForm = () => {
    isFormOpen.value = true
    // Prevent body scroll
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden'
    }
    
    // Google Ads Tracking - Add to Cart
    if (typeof window !== 'undefined' && (window as any).gtag) {
      ;(window as any).gtag('event', 'add_to_cart', {
        value: 295000,
        currency: 'IDR',
        transaction_id: localStorage.getItem('aid_trx_id') || '',
        items: [
          {
            item_id: 'ABD-01',
            item_name: 'Aid Tech Hearing Aid',
            price: 295000,
            quantity: 1
          }
        ]
      })
    }
  }

  const closeForm = () => {
    isFormOpen.value = false
    // Restore body scroll
    if (typeof document !== 'undefined') {
      document.body.style.overflow = ''
    }
  }

  const toggleForm = () => {
    if (isFormOpen.value) closeForm()
    else openForm()
  }

  return {
    isFormOpen,
    openForm,
    closeForm,
    toggleForm
  }
}
