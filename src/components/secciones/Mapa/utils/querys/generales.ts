import { Filtros } from "../../ViewMapa.vue";

export interface ResultadoFiltros {
  where: string;
  params: unknown[];
}

export function generarFiltros(
  filtros: Filtros
): ResultadoFiltros {

  const condiciones: string[] = [];
  const params: unknown[] = [];

  for (const [filtro, valor] of Object.entries(filtros)) {

    if (
      valor === undefined ||
      valor === null ||
      valor === ''
    ) continue;

    const columna = columnas[filtro as keyof Filtros];

    if (!columna) continue;

    // Array: IN
    if (Array.isArray(valor)) {
      if (!valor.length) continue;

      condiciones.push(
        `${columna} IN (${valor.map(() => '?').join(', ')})`
      );

      params.push(...valor);
      continue;
    }

    // Rango: BETWEEN o comparaciones
    if (
      typeof valor === 'object' &&
      'desde' in valor ||
      typeof valor === 'object' &&
      'hasta' in valor
    ) {
      const rango = valor as FiltroRango;

      if (rango.desde !== undefined) {
        condiciones.push(`${columna} > ?`);
        params.push(rango.desde);
      }

      if (rango.hasta !== undefined) {
        condiciones.push(`${columna} <= ?`);
        params.push(rango.hasta);
      }

      continue;
    }

    // Operadores: >, <, >=, <=, !=, =
    if (
      typeof valor === 'object' &&
      'operador' in valor &&
      'valor' in valor
    ) {
      const { operador, valor: valorFiltro } = valor as FiltroOperador;

      const operadoresPermitidos: Operador[] = [
        '=', '>', '<', '>=', '<=', '!='
      ];

      if (!operadoresPermitidos.includes(operador)) continue;

      condiciones.push(`${columna} ${operador} ?`);
      params.push(valorFiltro);
      continue;
    }

    // Igualdad por defecto
    condiciones.push(`${columna} = ?`);
    params.push(valor);
  }

  return {
    where: condiciones.length
      ? ` AND ${condiciones.join(' AND ')}`
      : '',
    params
  };
}
type Operador = '=' | '>' | '<' | '>=' | '<=' | '!=';
export interface FiltroRango {
  desde?: number;
  hasta?: number;
}
export interface FiltroRangoFecha{
  operador: Operador;
  valor: string;
}
export interface FiltroOperador {
  operador: Operador;
  valor: number;
}
const columnas: Partial<Record<keyof Filtros, string>> = {
  id_ef:          'p1.ID_EF',
  id_municipio:   'p1.ID_MUN',
  fase:           'p1.FASE',
  tipo3_PPI:      "p1.TIPO3_PPI",
  estatus:        "p1.ESTATUS_OPERACION",
  region:         "p1.REGION",
  metropoli:      "p1.METROPOLI",
  ramo:           "p1.RAMO",
  unidad:         "p1.UNIDAD",

  monto_total:    "p1.MONTO_TOTAL_INVERSION",
  clasificacion:  "CLASIFICACION",
  numProyectos:   "p2.TOTAL_PROYECTOS",
  fechaInicial:"p1.FECHA_INICIO_CAL_FF",
  fechaFinal:"p1.FECHA_FIN_CAL_FF"

};
export const formatearMoneda = (valor: number) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(valor);
};
export function descargarCSV<T extends Record<string, any>>(
  data: T[],
  filename: string = 'export.csv'
): void {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);

  const escapeCSV = (value: any): string => {
    if (value === null || value === undefined) return '';

    const stringValue = String(value);

    // Escapar comillas y envolver valores que lo necesiten
    if (/[",\n\r]/.test(stringValue)) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }

    return stringValue;
  };

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...data.map(row =>
      headers.map(header => escapeCSV(row[header])).join(',')
    )
  ].join('\r\n');

  // BOM para compatibilidad con Excel
  const blob = new Blob(
    ['\uFEFF' + csvContent],
    { type: 'text/csv;charset=utf-8;' }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}
