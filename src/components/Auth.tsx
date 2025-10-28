import { useEffect, useState } from "react"
import { Outlet, useLocation, useNavigate } from "react-router-dom"

const info = {
    register: {
        message: "¿Ya tienes una cuenta?",
        description: "Ingresa a la pagina de inicio de sesión",
        button: "Iniciar sesión",
    },
    login: {
        message: "¿No tienes una cuenta?",
        description: "Regístrate para que puedas acceder a todos los servicios",
        button: "Regístrate",
    },
    '': {
        message: "¿No tienes una cuenta?",
        description: "Regístrate para que puedas acceder a todos los servicios",
        button: "Regístrate",
    }
}

function Auth() {
    const [bgRot, setBgRot] = useState(0)
    const location = useLocation().pathname.split("/").pop() as "login" | "register"
    const navegarA = useNavigate()

    useEffect(() => {
        const interval = setInterval(() => {
            setBgRot((old) => (old + 1) % 360)
        }, 50)
        return () => clearInterval(interval)
    })

    const viajarA = () => {
        if (location === "login") {
            navegarA("/auth/register")
        } else if (location === "register") {
            navegarA("/auth/login")
        } else {
            navegarA("/auth/login")
        }
    }
    return (
        <div
            className="fixed w-screen h-screen flex justify-center items-center"
            style={{
                background: `linear-gradient(${bgRot}deg, #000000, #5682B1, #739EC9)`,
            }}
        >
            <div className="bg-[#739EC9] w-[90vw] max-w-[600px] h-[90vh] max-h-[500px] rounded-3xl flex justify-between flex-row shadow-2xl overflow-hidden border border-[#000000]/40">
                {/* Panel izquierdo */}
                <div
                    className="h-full w-1/2 flex flex-col justify-center items-center p-4 space-y-4"
                    style={{ backgroundColor: "#5682B1" }}
                >
                    <strong className="text-[#FFE8DB] text-lg text-center drop-shadow-md">
                        {info[location].message}
                    </strong>
                    <p className="text-[#FFE8DB] text-sm text-justify opacity-90">
                        {info[location].description}
                    </p>
                    <button
                        onClick={viajarA}
                        className="cursor-pointer font-bold px-5 py-2 rounded-lg transition hover:opacity-80 shadow-md"
                        style={{
                            backgroundColor: "#FFE8DB",
                            color: "#000000",
                        }}
                    >
                        {info[location].button}
                    </button>
                </div>

                {/* Panel derecho */}
                <div
                    className="w-1/2 flex justify-center items-center"
                    style={{ backgroundColor: "#FFE8DB" }}
                >
                    <Outlet />
                </div>
            </div>
        </div>
    )
}

export default Auth