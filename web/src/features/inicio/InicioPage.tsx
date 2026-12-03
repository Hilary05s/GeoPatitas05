import { CajaAliados } from './CajaAliados';
import { ComoFunciona } from './ComoFunciona';
import { FranjaCifras } from './FranjaCifras';
import { Hero } from './Hero';
import { ReportesRecientes } from './ReportesRecientes';

/**
 * Página: Inicio (/)
 * Réplica de index.html (data-view="inicio"). Las cifras, los reportes recientes y los
 * aliados cargan cada uno por separado: si uno falla, los demás se siguen mostrando.
 */
export function InicioPage() {
  return (
    <>
      <Hero />
      <FranjaCifras />
      <ComoFunciona />
      <LineaDoble />
      <ReportesRecientes />
      <LineaDoble />
      <CajaAliados />
    </>
  );
}

/** .rule-double: separador café de doble línea entre secciones. */
function LineaDoble() {
  return <hr className="mx-auto my-0 max-w-[1192px] border-0 border-t-[3px] border-double border-kraft max-sm:mx-4" />;
}
