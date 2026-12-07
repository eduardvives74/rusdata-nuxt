type userLogin = {
  correo: string;
  pswd: string;
}

type usuario = {
  _id: string;
  apellido: string;
  correo: string;
  createdAt: Date;
  nombre: string;
  pswd: string;
  tipo: string;
  updatedAt: Date;
  usuario: string;
  avatar?: object
}

type signinResponse = {
  error: boolean;
  usuario?: usuario;
  message?: string;
  remember?: boolean
}

export type { userLogin, signinResponse, usuario } 