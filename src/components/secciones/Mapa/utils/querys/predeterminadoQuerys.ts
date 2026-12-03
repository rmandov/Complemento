import { Filtros } from "../../ViewMapa.vue";
import { PPI, query } from "../duckdb";
import { generarFiltros } from "./generales";

/**Función para traer el total de ppi*/
export async function contarTotal(filtros: Filtros): Promise<ContarTotal> {
  const filtrar = generarFiltros(filtros);

  const querySql: string = `SELECT COUNT(*) AS total
FROM PPI p1 WHERE 1 = 1 ${filtrar.where};
`;

  const respuesta = await query<ContarTotal>(querySql, filtrar.params);
  return {
    total: parseInt(respuesta[0].total.toString()),
  };
}

/**Función para traer el top 3 de ppi*/
export async function calcularTop3(filtros: Filtros): Promise<CalcularTop3[]> {
  const filtrar = generarFiltros(filtros);

  const querySql: string = `
  WITH PROYECTOS AS (
    SELECT
        ID_EF,
        COUNT(CC) AS TOTAL_PROYECTOS
    FROM PPI
    GROUP BY ID_EF
)

SELECT CLASIFICACION, COUNT(*) AS total
FROM ppi p1 JOIN PROYECTOS p2 ON p1.ID_EF = p2.ID_EF
WHERE CLASIFICACION IS NOT NULL ${filtrar.where}
GROUP BY CLASIFICACION
ORDER BY total DESC
LIMIT 3;
`;

  const respuesta = await query<CalcularTop3>(querySql, filtrar.params);
  return respuesta;
}

/**Función para traer los proyectos*/
export async function obtenerPPIFIltro(filtros: Filtros): Promise<PPI[]> {
  const filtrar = generarFiltros(filtros);
  const querySql: string = `
  WITH PROYECTOS AS (
    SELECT
        ID_EF,
        COUNT(CC) AS TOTAL_PROYECTOS
    FROM PPI
    GROUP BY ID_EF
)
SELECT
    p1.*,
    p2.TOTAL_PROYECTOS
FROM PPI p1
LEFT JOIN PROYECTOS p2
    ON p1.ID_EF = p2.ID_EF
    WHERE 1 = 1 ${filtrar.where}
  `;
  console.log(querySql, filtrar.params);

  const respuesta = await query<PPI>(querySql, [...filtrar.params]);
  return respuesta;
}
export async function obtenerEstatus(): Promise<ListaEstatus[]> {
  const querySql: string = `SELECT DISTINCT ESTATUS_OPERACION FROM PPI ORDER BY ESTATUS_OPERACION ASC`;
  const respuesta = await query<ListaEstatus>(querySql);
  return respuesta;
}

export async function obtenerEF(filtros: Filtros): Promise<ListaEF[]> {
  const filtrar = generarFiltros(filtros);
  const querySql: string = `SELECT DISTINCT ID_EF, EF FROM PPI p1 WHERE CAST(ID_EF AS INTEGER) < 33 ${filtrar.where} ORDER BY ID_EF ASC`;
  const respuesta = await query<ListaEF>(querySql, filtrar.params);
  return respuesta;
}
export async function obtenerMunicipios(filtros: Filtros): Promise<ListaMunicipio[]> {
  const filtrar = generarFiltros(filtros);

  const querySql: string = `SELECT DISTINCT  ID_EF, ID_MUN, MUN  FROM PPI p1 WHERE 1 = 1 ${filtrar.where} ORDER BY MUN ASC `;
  const respuesta = await query<ListaMunicipio>(querySql, filtrar.params);
  return respuesta;
}
export async function obtenerRegiones(): Promise<ListaRegiones[]> {
  const querySql: string = `SELECT DISTINCT REGION FROM PPI ORDER BY REGION ASC`;
  const respuesta = await query<ListaRegiones>(querySql);
  return respuesta;
}
export async function obtenerMertropolis(): Promise<ListaMetropolis[]> {
  const querySql: string = `SELECT DISTINCT METROPOLI FROM PPI ORDER BY METROPOLI ASC`;
  const respuesta = await query<ListaMetropolis>(querySql);
  return respuesta;
}

export async function obtenerRamos(filtros: Filtros): Promise<ListaRamo[]> {
  const filtrar = generarFiltros(filtros);
  const querySql: string = `SELECT DISTINCT RAMO FROM PPI p1 WHERE 1 = 1 ${filtrar.where} ORDER BY RAMO ASC`;
  const respuesta = await query<ListaRamo>(querySql, filtrar.params);
  return respuesta;
}
export async function obtenerUnidades(filtros: Filtros): Promise<ListaUnidad[]> {
  const filtrar = generarFiltros(filtros);
  const querySql: string = `SELECT DISTINCT UNIDAD FROM PPI p1 WHERE 1 = 1 ${filtrar.where} ORDER BY UNIDAD ASC`;
  const respuesta = await query<ListaUnidad>(querySql, filtrar.params);
  return respuesta;
}
export async function obtenerClasificaciones(): Promise<ListaClasificaciones[]> {
  const querySql: string = `SELECT DISTINCT CLASIFICACION FROM PPI p1 WHERE CLASIFICACION NOT NULL ORDER BY CLASIFICACION ASC`;
  const respuesta = await query<ListaClasificaciones>(querySql);
  return respuesta;
}
export async function obtenerPPExtranjero(filtros: Filtros): Promise<ListaEnExtranjero[]> {
  const filtrar = generarFiltros(filtros);
  const querySql: string = `
    WITH PROYECTOS AS (
    SELECT
        ID_EF,
        COUNT(CC) AS TOTAL_PROYECTOS
    FROM PPI
    GROUP BY ID_EF
)
  SELECT  p1.EF AS TIPO,
    COUNT(*) AS TOTAL FROM PPI p1 JOIN PROYECTOS p2 ON p1.ID_EF = p2.ID_EF WHERE p1.ID_EF IN ('33', '34', '35')  ${filtrar.where}
GROUP BY p1.ID_EF, p1.EF ORDER BY p1.ID_EF`;
  const respuesta = await query<ListaEnExtranjero>(querySql, filtrar.params);
  return respuesta;
}
export async function obtenerRangoFechas(filtros: Filtros): Promise<ListaRangoFechas> {
    const filtrar = generarFiltros(filtros);

  const querySql: string = `
  WITH PROYECTOS AS (
    SELECT
        ID_EF,
        COUNT(CC) AS TOTAL_PROYECTOS
    FROM PPI
    GROUP BY ID_EF
)

  SELECT
    MIN(YEAR(FECHA_INICIO_CAL_FF)) AS INICIAL,
    MAX(YEAR(FECHA_FIN_CAL_FF)) AS FINAL
FROM PPI p1 JOIN PROYECTOS p2 ON p1.ID_EF = p2.ID_EF  WHERE 1 = 1 ${filtrar.where}`;
  const respuesta = await query<ListaRangoFechas>(querySql, filtrar.params);
  return respuesta[0];
}
export interface ContarTotal {
  total: number;
}
export interface CalcularTop3 {
  CLASIFICACION: string;
  total: number;
}
export interface ListaEstatus {
  ESTATUS_OPERACION: string;
}
export interface ListaEF {
  EF: string;
  ID_EF: string;
}
export interface ListaMunicipio {
  MUN: string;
  ID_MUN: string;
}
export interface ListaRegiones {
  REGION: string;
}
export interface ListaMetropolis {
  METROPOLI: string;
}
export interface ListaRamo {
  RAMO: string;
}
export interface ListaUnidad {
  UNIDAD: string;
}
export interface ListaClasificaciones {
  CLASIFICACION: string;
}
export interface ListaEnExtranjero {
  TIPO: string;
  TOTAL: number;
}
export interface ListaRangoFechas{
  INICIAL:number;
  FINAL:number;
}
