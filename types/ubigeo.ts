export interface Distrito {
  id: number;
  nombre: string;
  idProvincia: number;
}

export interface Provincia {
  id: number;
  nombre: string;
  idDepartamento: number;
  distritos: Distrito[];
}

export interface Departamento {
  id: number;
  nombre: string;
  provincias: Provincia[];
}