import { useState, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"

function Welcome() {
    const [bgRot, setBgRot] = useState(0)
    const location = useLocation().pathname.split("/").pop() as "login" | "register" | ""
    const navegarA = useNavigate()

    useEffect(() => {
            const interval = setInterval(() => {
                setBgRot((old) => (old + 1) % 360)
            }, 50)
            return () => clearInterval(interval)
    })

    const viajarAlog = () => {
        if (location === ""){
        navegarA("/auth/login")
      }
    }

    const viajarAreg = () => {
      if (location === ""){
        navegarA("/auth/register")
      }
    }

  return (
    <div className="fixed w-screen h-screen flex justify-center items-center" style={{background: `linear-gradient(${bgRot}deg, #000000, #5682B1, #739EC9)`,}}>
      <div className="flex-col justify-center items-center text-center p-5 space-y-4 bg-white/20 rounded-lg shadow-lg gap-4">
        <h1 className="text-white font-bold text-4xl">Bienvenido Al Registro De Vacunas</h1>
        <p className="text-white font-semibold text-xl mt-4">Por favor, inicie sesión o regístrese para continuar</p>
        
        <div className="flex justify-center items-center p-5 space-x-10">
          <button onClick={viajarAlog} className="bg-[#5682B1] text-black p-3 rounded-xl cursor-pointer font-bold w-35 hover:opacity-80 shadow-md">Iniciar Sesión</button>
          <button onClick={viajarAreg} className="bg-black text-[#5682b1] p-3 rounded-xl cursor-pointer font-bold w-35 hover:opacity-80 shadow-md">Registrarse</button>
        </div>
      </div>
    </div>
  )
}

export default Welcome