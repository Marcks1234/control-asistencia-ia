export interface EmpleadoTardanza {
  id: string;
  iniciales: string;
  nombre: string;
  dni?: string;
  cargo?: string;
  codigo_biometrico: string;
  departamento: string;
  turno: string;
  minutos_tardanza: number;
  hora_entrada: string;
  punto_acceso: string;
  confianza_ia?: number;
  motivo?: string;
  estado: 'TARDANZA' | 'PRESENTE' | 'FALTA' | 'JUSTIFICADO';
}

export interface DepartamentoResumenItem {
  nombre: string;
  total: number;
  presentes: number;
  tardanzas: number;
  ausentes: number;
}

export interface ResumenDiaMetadata {
  empresa: string;
  fecha: string;
  total: number;
  presentes: number;
  tardanzas: number;
  ausentes: number;
  porcentajeAsistencia: number;
  porcentajePuntualidad: number;
  departamentos: DepartamentoResumenItem[];
}

export interface ReporteAreaMetadata {
  area: string;
  fecha: string;
  esFallbackGeneral?: boolean;
  total: number;
  presentes: number;
  tardanzas: number;
  ausentes: number;
}

export interface MetadataMensaje {
  tipo?: 'TARJETA_TARDANZA' | 'REPORTE_OPERACIONES' | 'RESUMEN_DIA';
  empleado?: EmpleadoTardanza;
  empleados?: EmpleadoTardanza[];
  resumenDia?: ResumenDiaMetadata;
  reporteArea?: ReporteAreaMetadata;
}

export interface InteraccionChat {
  id: string;
  mensaje: string;
  respuesta: string;
  metadata?: MetadataMensaje;
  fecha: string;
}

export interface ResumenAsistenciaDia {
  presentes: number;
  tardanzas: number;
  ausentes: number;
  total_plantilla?: number;
  puntualidad_semanal?: string;
}

export interface EstadoInicialAsistente {
  ok: boolean;
  resumen: ResumenAsistenciaDia;
  historial: InteraccionChat[];
}
