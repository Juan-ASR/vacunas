import { useForm } from "react-hook-form"
import Campo from "./Campo"
// import viajarA from "./Auth"

interface DatosForm {
    nombre: string;
    apellido: string;
    cedula: number
    telefono: number;
    foto: FileList
    clave: string
    clave_confirm: string;
}

function Register() {

    const { register, formState: { errors }, handleSubmit } = useForm<DatosForm>()

    const handlerSubmit = handleSubmit(async (data) => {
        try {
            const cuerpo = new FormData()
            cuerpo.append("nombre", data.nombre)
            cuerpo.append("apellido", data.apellido)
            cuerpo.append("cedula", String(data.cedula))
            cuerpo.append("telefono", String(data.telefono))
            cuerpo.append("foto", data.foto[0])
            cuerpo.append("clave", data.clave)

            const peticion = await fetch("http://localhost:3000/api/usuarios", {
                method: "POST",
                body: cuerpo
            })

            const respuesta = await peticion.json()
            console.log(respuesta)
            alert("Usuario registrado con éxito")
            // viajarA("/auth/login")
        } catch (error) {
            alert("Ha ocurrido un error")
            console.error(error)
        }
    })

    return (
        <div className="flex flex-col items-center p-2 space-y-4">
            <div className="text-[#5682B1] font-bold text-xl">Registrarse</div>
            <form className="flex flex-col items-center justify-between" onSubmit={handlerSubmit}>
                <Campo nombre="nombre" titulo="Nombre" placeholder="Juan" tipo="text" errors={errors} regis={register("nombre", {
                    required: {
                        value: true,
                        message: "Este campo es obligatorio"
                    },
                    minLength: {
                        value: 3,
                        message: "El nombre debe tener al menos 3 caracteres"
                    }
                })} />

                <Campo nombre="apellido" titulo="Apellido" placeholder="Pérez" tipo="text" errors={errors} regis={register("apellido", {
                    required: {
                        value: true,
                        message: "Este campo es obligatorio"
                    },
                    minLength: {
                        value: 3,
                        message: "El apellido debe tener al menos 3 caracteres"
                    }
                })} />

                <Campo nombre="cedula" titulo="Cédula" placeholder="12345678" tipo="number" errors={errors} regis={register("cedula", {
                    required: {
                        value: true,
                        message: "Este campo es obligatorio"
                    }
                })} />

                <Campo nombre="foto" titulo="Ingresar foto" placeholder="" tipo="file" errors={errors} regis={register("foto", {
                    required: {
                        value: true,
                        message: "Este campo es obligatorio"
                    }
                })} />

                <Campo nombre="telefono" titulo="Teléfono" placeholder="300 555 5555" tipo="number" errors={errors} regis={register("telefono", {
                    required: {
                        value: true,
                        message: "Este campo es obligatorio"
                    }
                })} />

                <Campo nombre="clave" titulo="Contraseña" placeholder="********" tipo="password" errors={errors} regis={register("clave", {
                    required: {
                        value: true,
                        message: "Este campo es obligatorio"
                    }
                })}/>

                <Campo nombre="clave_confirm" titulo="Confirmar Contraseña" placeholder="********" tipo="password" errors={errors} regis={register("clave_confirm", {
                    required: {
                        value: true,
                        message: "Este campo es obligatorio"
                    }
                })}/>
                
                <button type="submit" className="cursor-pointer bg-[#5682B1] text-[#FFE8DB] font-bold px-2 py-1 rounded">
                    Registrarse
                </button>
            </form>
            
        </div>
    )
}

export default Register


