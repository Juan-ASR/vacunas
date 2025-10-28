import { useState } from "react"
import type { CampoProps } from "./types"
import type { FieldValues } from "react-hook-form"

function Campo<T extends FieldValues>({ titulo, tipo, placeholder, regis, errors, nombre }: CampoProps<T>) {

    // Use state de arriba para hacer el mostrar y ocultar contraseña
    const [showPass, setShowPass] = useState<boolean>(false)

    return (
        <label className="flex flex-col text-[#000000]">
            {/* tipo que el label del campo es igual al prop */}
            <span className="text-[.7rem] text-[#000000]">{titulo}</span>
            <div className="relative flex items-center">
                <input
                    className="w-full rounded px-2 py-0.5 text-xs 
                            bg-[#739EC9]/30 border border-[#5682B1]
                            focus:outline-none focus:ring-2 focus:ring-[#5682B1] focus:border-[#5682B1]
                            text-[#000000] placeholder-[#000000]/60"
                    // Desafio del logo:
                    // Si el tipo es password entonces
                    // (si showPass es verdadero) entonces
                    // el input es text
                    // sino
                    // el input es password
                    type={tipo === "password" ? showPass ? "text" : "password" : tipo}
                    placeholder={placeholder}
                    {...regis}
                />
                {/* si el tipo es password, quiere decir que quiero mostrar el ojito de mostrar u ocultar clave */}
                {tipo === "password" &&
                    <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-1 cursor-pointer text-[#5682B1]"
                    >
                        {/* Las palabras 'hide' y 'show' son imágenes, se deben reemplazar por algo como 'https://ojito.png' */}
                        {/* <img src={showPass ? hide : show} alt="Show key" /> */}
                    </button>
                }
            </div>
            {/* Párrafo de error, como el objeto 'errors' guarda todos los campos, le decimos que solo queremos el que le indicamos en el register */}
            {errors[nombre] && <span className="text-red-600 text-[.5rem]">{errors[nombre]?.message?.toString()}</span>}
        </label>
    )
}

export default Campo