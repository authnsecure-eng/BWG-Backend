import { useEffect } from 'react';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | PCMC BWG` : 'PCMC BWG | Bulk Waste Generator System';
  }, [title]);
}
