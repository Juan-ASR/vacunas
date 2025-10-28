import { BrowserRouter, Route, Routes } from "react-router-dom"
import Login from "./components/Login"
import Auth from "./components/Auth"
import Register from "./components/Register"
import Welcome from "./components/Welcome"
import { useEffect, useState } from "react"
import Modify from "./components/Modify"

function Home(){
  return(
    <Modify/>
  )
}


function App() {

  const [enter, setEnter] = useState<boolean>(false)

  useEffect(()=>{
    const usuario = localStorage.getItem("usuario")
    if (usuario){
      setEnter(true)
    } else {
      setEnter(false)
    }
  }, [])

  return (
    <div className='flex justify-center items-center h-screen'>
      <BrowserRouter basename="/Vacunas">
        <Routes>
          <Route path="/" element={<Welcome/>}/>
          {enter && <Route path="/home" element={<Home/>}/>}
          <Route path="/auth" element={<Auth/>}>
            <Route index element={<p>estas en el index /auth</p>}/>
            <Route path="login" element={<Login setEnter={setEnter}/>}/>
            <Route path="register" element={<Register/>}/>
          </Route>
          <Route path="*" element={<p>404 Not Found</p>}/>
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
