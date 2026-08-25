'use client'

import { useState, useCallback } from 'react'
import { useAction } from 'convex/react'
import { api } from '@convex/_generated/api'
import { useCart } from '@/features/cart/hooks/useCart'
import type { Id } from '@convex/_generated/dataModel'

function extractErrorMessage(err: unknown): string {
  if (!(err instanceof Error)) return 'حدث خطأ أثناء إرسال الطلب'
  const msg = err.message
  // Convex wraps the error — extract the Arabic message after the last colon
  const arabicMatch = msg.match(/[\u0600-\u06FF][^!]*!/)
  if (arabicMatch) return arabicMatch[0]
  return 'حدث خطأ أثناء إرسال الطلب، يرجى المحاولة مجدداً'
}

export function useCheckout() {
  const { cart, cartTotal, clearCart, removeFromCart } = useCart()
  const placeOrder = useAction(api.orders.placeOrder)

  const [customerName, setCustomerName]   = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [isLoading, setIsLoading]         = useState(false)
  const [isSuccess, setIsSuccess]         = useState(false)
  const [error, setError]                 = useState<string | null>(null)

  const submitOrder = useCallback(async () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('الرجاء إدخال الاسم ورقم الهاتف')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      await placeOrder({
        customerName:  customerName.trim(),
        customerPhone: customerPhone.trim(),
        totalPrice:    cartTotal,
        items: cart.map(item => ({
          productId: item.id as Id<'products'>,
          title:     item.title,
          quantity:  item.quantity,
          price:     item.price,
        })),
        loop: false,
      })

      setIsSuccess(true)
      clearCart()

      setTimeout(() => {
        setIsSuccess(false)
        setCustomerName('')
        setCustomerPhone('')
      }, 3000)

    } catch (err) {
      const message = extractErrorMessage(err)
      setError(message)

      // If a product is out of stock, remove it from cart so user can't retry
      // with a product that no longer has inventory
      if (message.includes('نفذت كميته')) {
        const outOfStockTitle = message.match(/\[(.*?)\]/)?.[1]
        if (outOfStockTitle) {
          const item = cart.find(i => i.title === outOfStockTitle)
          if (item) removeFromCart(item.id)
        }
      }
    } finally {
      setIsLoading(false)
    }
  }, [cart, cartTotal, customerName, customerPhone, clearCart, removeFromCart, placeOrder])

  const reset = useCallback(() => {
    setCustomerName('')
    setCustomerPhone('')
    setError(null)
    setIsSuccess(false)
  }, [])

  return {
    customerName, setCustomerName,
    customerPhone, setCustomerPhone,
    isLoading, isSuccess, error,
    submitOrder, reset,
  }
}
