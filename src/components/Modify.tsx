import { useForm } from "react-hook-form"
import Campo from "./Campo"

interface DataModify {
    _id: string
    cedula: string
    nombre: string
    apellido: string
    telefono: string
    foto: FileList
    clave: string
    nueva_clave: string
}

function Modify() {
    const { register, formState: { errors }, handleSubmit } = useForm<DataModify>()

    const handlerSubmit = handleSubmit(async (data) => {
        try {
            const cuerpo = new FormData()
            cuerpo.append("cedula", data.cedula)
            cuerpo.append("nombre", data.nombre)
            cuerpo.append("apellido", data.apellido)
            cuerpo.append("telefono", data.telefono)
            cuerpo.append("foto", data.foto[0])
            cuerpo.append("clave", data.clave)
            cuerpo.append("claveNueva", data.nueva_clave)

            const peticion = await fetch(`http://localhost:3000/api/usuarios/${data._id}`, {
                method: "PUT",
                body: cuerpo
            })

            const respuesta = await peticion.json()
            if (!peticion.ok) throw new Error("Error al modificar")
            alert("Usuario modificado con éxito")
            console.log(respuesta)
        } catch (error) {
            alert("Ha ocurrido un error")
            console.error(error)
        }
    })

    return (
        <div className="flex flex-col items-center p-2 space-y-4">
            <div className="text-[#5682B1] font-bold text-xl">Modificar Datos</div>

            <form className="flex flex-col items-center justify-between" onSubmit={handlerSubmit}>
                <Campo
                    nombre="_id"
                    titulo="ID de MongoDB"
                    placeholder="Ej: 6710e5c92a9a2b7d1f0c8f52"
                    tipo="text"
                    errors={errors}
                    regis={register("_id", {
                        required: { value: true, message: "El ID del usuario es obligatorio" }
            })}/>

                <Campo nombre="cedula" titulo="Cedula" placeholder="1234567890" tipo="number" errors={errors} regis={register("cedula",{
                    required: {value:true, message: "Este campo es obligatorio"}
                })}/>


                <Campo nombre="nombre" titulo="Nombre" placeholder="Juan" tipo="text" errors={errors} regis={register("nombre", {
                    required: { value: true, message: "Este campo es obligatorio" }
                })} />

                <Campo nombre="apellido" titulo="Apellido" placeholder="Pérez" tipo="text" errors={errors} regis={register("apellido", {
                    required: { value: true, message: "Este campo es obligatorio" }
                })} />

                <Campo nombre="telefono" titulo="Teléfono" placeholder="1234567890" tipo="number" errors={errors} regis={register("telefono", {
                    required: { value: true, message: "Este campo es obligatorio" },
                    minLength: { value: 10, message: "El teléfono debe tener al menos 10 dígitos" }
                })} />

                <Campo nombre="foto" titulo="Foto" placeholder="" tipo="file" errors={errors} regis={register("foto")} />

                <Campo nombre="clave" titulo="Clave Actual" placeholder="********" tipo="password" errors={errors} regis={register("clave", {
                    required: { value: true, message: "Este campo es obligatorio" }
                })} />

                <Campo nombre="nueva_clave" titulo="Nueva Clave" placeholder="********" tipo="password" errors={errors} regis={register("nueva_clave", {
                    required: { value: true, message: "Este campo es obligatorio" }
                })} />

                <button type="submit" className="bg-[#5682B1] text-white font-bold py-2 px-4 rounded hover:bg-[#3a5ea8] transition-colors">
                    Modificar
                </button>
            </form>
        </div>
    )
}

export default Modify
