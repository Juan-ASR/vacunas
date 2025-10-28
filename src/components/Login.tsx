import { useForm } from "react-hook-form"
// import show from "../icons/show.svg"
// import hide from "../icons/hide.svg"
import Campo from "./Campo"
import { useNavigate } from "react-router-dom"



interface DataLogin {
    cedula: number
    clave: string
}

function Login({setEnter}: {setEnter: (value: boolean) => void}) {

    // const [tipoClave, setTipoClave] = useState<"password" | "text">("password")

    // const turnTipoClave = () => {
    //     if (tipoClave === "password") {
    //         setTipoClave("text")
    //     } else {
    //         setTipoClave("password")
    //     }
    // }

    const { register, formState: { errors }, handleSubmit } = useForm<DataLogin>()
    const navegarA = useNavigate()

    const handlerSubmit = handleSubmit(async (dato) => {
        try {
            const peticion = await fetch(`http://localhost:3000/api/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dato)
            })
            if (!peticion.ok){
                throw new Error("Las credenciales ingresadas no son validas")
            }
            const respuesta = await peticion.json()
            localStorage.setItem("usuario", JSON.stringify(respuesta))
            setEnter(true)
            navegarA("/home")
            console.log(respuesta)
        } catch (error) {
            console.error("Hubo un error")
            console.error(error)
        }
    })

    return (
        <div className="flex flex-col items-center p-2 space-y-4">
            <div className="text-[#5682B1] font-bold text-xl">Iniciar sesión</div>
            <form className="flex flex-col items-center space-y-4" onSubmit={handlerSubmit}>
                <Campo nombre="cedula" titulo="Cédula" placeholder="12345678" tipo="number" errors={errors} regis={register("cedula", {
                    required: {
                        value: true,
                        message: "Este campo es obligatorio"
                    }
                })} />

                <Campo
                    nombre="clave"
                    titulo="Contraseña"
                    placeholder="********"
                    tipo="password"
                    errors={errors}
                    regis={register("clave", {
                        required: {
                            value: true,
                            message: "Este campo es obligatorio"
                        }
                    })}
                />

                <button type="submit" className="cursor-pointer bg-[#5682B1] text-[#FFE8DB] font-bold px-2 py-1 rounded">
                    Ingresar
                </button>
            </form>
        </div>
    )
}

export default Login