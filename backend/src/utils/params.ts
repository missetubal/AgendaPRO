export function parametroString(valor: unknown): string {
  if (typeof valor === 'string') {
    return valor;
  }
  if (Array.isArray(valor) && typeof valor[0] === 'string') {
    return valor[0];
  }
  return '';
}
