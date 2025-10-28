import { type FieldValues, type FieldErrors, type UseFormRegisterReturn } from "react-hook-form"

export interface DatosFormRegister{
    nombre: string
    apellido: string
    cedula: number
    telefono: number
    foto: FileList
    clave: string
    clave_confirm: string

}

// Estas importaciones son necesarias

// Problema: Estoy repitiendo los campos y su estilo
// Solución: Crear un componente tipado para agrupar cada campo
// Creo una interfaz al que le puedo colocar cualquier conjunto de datos T
export interface CampoProps<T extends FieldValues> {
    titulo: string;
    tipo: "text" | "email" | "password" | "number" | "tel" | "file";
    // Es lo que aparece en el input de ejemplo
    placeholder: string;
    // Es el register de react-hook-form, para que podamos enviar los requisitos del campo
    regis: UseFormRegisterReturn;
    // Errores que provienen de react-hook-form, para colocar el párrafo de error enseguida
    errors: FieldErrors<T>;
    // limitar al register para que solo aparezcan los nombres del conjunto de datos T
    nombre: keyof T;
}

