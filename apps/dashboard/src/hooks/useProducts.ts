import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import type { Id } from '../../../../convex/_generated/dataModel'
import type { Product, ProductFormData } from '../types'

export function useProducts() {
  const products = useQuery(api.products.get) as Product[] | undefined
  const createMutation = useMutation(api.products.create)
  const updateMutation = useMutation(api.products.update)
  const removeMutation = useMutation(api.products.remove)

  const createProduct = async (data: ProductFormData) => {
    await createMutation(data)
  }

  const updateProduct = async (id: string, data: Partial<ProductFormData>) => {
    await updateMutation({ id: id as Id<'products'>, ...data })
  }

  const removeProduct = async (id: string) => {
    await removeMutation({ id: id as Id<'products'> })
  }

  return {
    products: products ?? [],
    isLoading: products === undefined,
    createProduct,
    updateProduct,
    removeProduct,
  }
}
