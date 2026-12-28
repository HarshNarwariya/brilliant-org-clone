import { useEffect } from 'react'
import { APP_NAME, formatDocumentTitle } from '../lib/appMeta'

export function useDocumentTitle(pageTitle) {
  useEffect(() => {
    document.title = formatDocumentTitle(pageTitle)
    return () => {
      document.title = APP_NAME
    }
  }, [pageTitle])
}