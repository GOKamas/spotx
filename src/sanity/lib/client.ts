import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from '../env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Οι σελίδες κάνουν ISR (revalidate), οπότε δεν χρειαζόμαστε CDN cache από πάνω.
  useCdn: false,
})

/**
 * Ασφαλές fetch για server components: αν το Sanity δεν απαντήσει,
 * η σελίδα φορτώνει κανονικά με το fallback αντί να σκάσει όλο το site.
 */
export async function safeFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  fallback: T,
): Promise<T> {
  try {
    const data = await client.fetch<T>(query, params)
    return data ?? fallback
  } catch (err) {
    console.error('[sanity] fetch failed:', err)
    return fallback
  }
}
