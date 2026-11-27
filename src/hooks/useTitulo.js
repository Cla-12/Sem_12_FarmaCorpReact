import { useEffect } from 'react';

export function useTitulo(titulo) {
  useEffect(() => {
    document.title = `${titulo} | FarmaSalud Perú`;
  }, [titulo]);
}
