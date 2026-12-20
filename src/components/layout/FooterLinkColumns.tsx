import Link from 'next/link';

const DEPARTMENT_LINKS = [
  { href: '/catalogo/01', label: 'Licores y Destilados' },
  { href: '/catalogo/09', label: 'Cervezas y Maltas' },
  { href: '/catalogo/11', label: 'Alimentos y Víveres' },
  { href: '/catalogo/02', label: 'Refrescos y Bebidas' },
  { href: '/catalogo/05', label: 'Confitería y Snacks' },
  { href: '/catalogo/03', label: 'Hielo y Eventos' },
];

const SUPPORT_LINKS = [
  { href: '/preguntas-frecuentes', label: 'Ayuda y Preguntas Frecuentes (FAQ)', bold: true },
  { href: '/privacidad', label: 'Políticas de Privacidad y Cookies', bold: false },
  { href: '/terminos', label: 'Términos y Condiciones (+18)', bold: false },
  { href: '/favoritos', label: 'Mis Productos Favoritos', bold: false },
  { href: '/cuenta', label: 'Mi Cuenta y Seguimiento de Pedidos', bold: false },
];

export function FooterLinkColumns() {
  return (
    <>
      <div className="col-span-1 lg:col-span-2 space-y-3 sm:space-y-4">
        <h4 className="text-sm sm:text-base font-black text-white tracking-tight border-b border-white/15 pb-2 sm:pb-2.5">
          Departamentos
        </h4>
        <ul className="space-y-2 sm:space-y-2.5 text-[13px] sm:text-sm text-slate-300">
          {DEPARTMENT_LINKS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="hover:text-white transition-colors">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="col-span-1 lg:col-span-3 space-y-3 sm:space-y-4">
        <h4 className="text-sm sm:text-base font-black text-white tracking-tight border-b border-white/15 pb-2 sm:pb-2.5">
          Atención al Cliente
        </h4>
        <ul className="space-y-2 sm:space-y-2.5 text-[13px] sm:text-sm text-slate-300">
          {SUPPORT_LINKS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={
                  item.bold
                    ? 'hover:text-white transition-colors font-semibold'
                    : 'hover:text-white transition-colors'
                }
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
